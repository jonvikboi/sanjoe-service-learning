import { ObjectId } from "mongodb";
import { getCollection } from "@/lib/db/collections";
import {
  requireAuthSession,
  requireTeacherAssignment,
  requireClassAccess,
  requireHomeworkOwnership,
  getStudentClassIds,
} from "@/lib/permissions/authorization";
import {
  createHomeworkSchema,
  updateHomeworkSchema,
  validateInput,
  type CreateHomeworkInput,
  type UpdateHomeworkInput,
} from "@/lib/validators/schemas";
import type {
  HomeworkDocument,
  SubmissionDocument,
  ActionResult,
} from "@/types/database";

/* -------------------------------------------------------------------------- */
/*                        Homework Service                                     */
/*  CRUD operations for homework assignments managed by teachers.              */
/* -------------------------------------------------------------------------- */

/**
 * Creates a new homework assignment.
 * Only teachers assigned to the class+subject can create.
 */
export async function createHomework(
  input: CreateHomeworkInput
): Promise<ActionResult<HomeworkDocument>> {
  try {
    const session = await requireAuthSession();
    if (session.role !== "TEACHER" && session.role !== "ADMIN") {
      return { success: false, error: "Only teachers can create homework." };
    }

    const validation = validateInput(createHomeworkSchema, input);
    if (!validation.success) {
      return { success: false, error: validation.error, errors: validation.errors };
    }
    const data = validation.data;

    // Verify teacher is assigned to this class and subject
    if (session.role === "TEACHER") {
      await requireTeacherAssignment(session.id, data.classId, data.subjectId);
    }

    const homework = await getCollection<HomeworkDocument>("homework");
    const now = new Date();

    const doc: Omit<HomeworkDocument, "_id"> = {
      title: data.title,
      instructions: data.instructions,
      teacherId: new ObjectId(session.id),
      classId: new ObjectId(data.classId),
      subjectId: new ObjectId(data.subjectId),
      dueDate: new Date(data.dueDate),
      status: "ACTIVE",
      attachmentFileId: data.attachmentFileId
        ? new ObjectId(data.attachmentFileId)
        : undefined,
      attachmentFileName: data.attachmentFileName,
      attachmentFileSize: data.attachmentFileSize,
      createdAt: now,
      updatedAt: now,
    };

    const result = await homework.insertOne(doc as HomeworkDocument);

    return {
      success: true,
      data: { ...doc, _id: result.insertedId } as HomeworkDocument,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create homework";
    return { success: false, error: message };
  }
}

/**
 * Retrieves homework assignments filtered by class, subject, or teacher.
 */
export async function getHomework(filters: {
  classId?: string;
  subjectId?: string;
  teacherId?: string;
  status?: string;
  limit?: number;
  skip?: number;
}): Promise<ActionResult<HomeworkDocument[]>> {
  try {
    const session = await requireAuthSession();

    const query: Record<string, unknown> = {};
    if (filters.classId) {
      await requireClassAccess(session.id, filters.classId, session.role);
      query.classId = new ObjectId(filters.classId);
    }
    if (filters.subjectId) {
      query.subjectId = new ObjectId(filters.subjectId);
    }
    if (filters.teacherId) {
      query.teacherId = new ObjectId(filters.teacherId);
    }
    if (filters.status) {
      query.status = filters.status;
    }

    const homework = await getCollection<HomeworkDocument>("homework");
    const docs = await homework
      .find(query)
      .sort({ dueDate: -1 })
      .skip(filters.skip ?? 0)
      .limit(filters.limit ?? 50)
      .toArray();

    return { success: true, data: docs };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch homework";
    return { success: false, error: message };
  }
}

/**
 * Retrieves a single homework assignment by ID.
 */
export async function getHomeworkById(
  homeworkId: string
): Promise<ActionResult<HomeworkDocument>> {
  try {
    const session = await requireAuthSession();

    const homework = await getCollection<HomeworkDocument>("homework");
    const hw = await homework.findOne({ _id: new ObjectId(homeworkId) });

    if (!hw) {
      return { success: false, error: "Homework not found." };
    }

    // Verify user has access to the class
    await requireClassAccess(session.id, hw.classId.toHexString(), session.role);

    return { success: true, data: hw };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch homework";
    return { success: false, error: message };
  }
}

/**
 * Updates an existing homework assignment.
 * Only the teacher who created it (or admin) can update.
 */
export async function updateHomework(
  homeworkId: string,
  input: UpdateHomeworkInput
): Promise<ActionResult<HomeworkDocument>> {
  try {
    const session = await requireAuthSession();
    if (session.role !== "TEACHER" && session.role !== "ADMIN") {
      return { success: false, error: "Only teachers can update homework." };
    }

    const validation = validateInput(updateHomeworkSchema, input);
    if (!validation.success) {
      return { success: false, error: validation.error, errors: validation.errors };
    }
    const data = validation.data;

    const homework = await getCollection<HomeworkDocument>("homework");
    const existing = await homework.findOne({ _id: new ObjectId(homeworkId) });

    if (!existing) {
      return { success: false, error: "Homework not found." };
    }

    if (session.role === "TEACHER") {
      await requireHomeworkOwnership(session.id, existing.teacherId);
    }

    const updateFields: Record<string, unknown> = { updatedAt: new Date() };
    if (data.title !== undefined) updateFields.title = data.title;
    if (data.instructions !== undefined) updateFields.instructions = data.instructions;
    if (data.dueDate !== undefined) updateFields.dueDate = new Date(data.dueDate);
    if (data.status !== undefined) updateFields.status = data.status;
    if (data.attachmentFileId !== undefined) {
      updateFields.attachmentFileId = new ObjectId(data.attachmentFileId);
    }
    if (data.attachmentFileName !== undefined) {
      updateFields.attachmentFileName = data.attachmentFileName;
    }
    if (data.attachmentFileSize !== undefined) {
      updateFields.attachmentFileSize = data.attachmentFileSize;
    }

    const result = await homework.findOneAndUpdate(
      { _id: new ObjectId(homeworkId) },
      { $set: updateFields },
      { returnDocument: "after" }
    );

    if (!result) {
      return { success: false, error: "Failed to update homework." };
    }

    return { success: true, data: result };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update homework";
    return { success: false, error: message };
  }
}

/**
 * Deletes a homework assignment.
 * Only the teacher who created it (or admin) can delete.
 */
export async function deleteHomework(
  homeworkId: string
): Promise<ActionResult> {
  try {
    const session = await requireAuthSession();
    if (session.role !== "TEACHER" && session.role !== "ADMIN") {
      return { success: false, error: "Only teachers can delete homework." };
    }

    const homework = await getCollection<HomeworkDocument>("homework");
    const existing = await homework.findOne({ _id: new ObjectId(homeworkId) });

    if (!existing) {
      return { success: false, error: "Homework not found." };
    }

    if (session.role === "TEACHER") {
      await requireHomeworkOwnership(session.id, existing.teacherId);
    }

    await homework.deleteOne({ _id: new ObjectId(homeworkId) });

    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete homework";
    return { success: false, error: message };
  }
}

/**
 * Retrieves all active homework for a student across their enrolled classes.
 * Also attaches the student's submission status for each homework.
 */
export async function getStudentHomework(
  studentId: string
): Promise<ActionResult<(HomeworkDocument & { submission?: SubmissionDocument })[]>> {
  try {
    const session = await requireAuthSession();

    // Students can only view their own homework; admins can view any
    if (session.role === "STUDENT" && session.id !== studentId) {
      return { success: false, error: "You can only view your own homework." };
    }

    // Get all classes the student is enrolled in
    const classIds = await getStudentClassIds(studentId);
    if (classIds.length === 0) {
      return { success: true, data: [] };
    }

    const homework = await getCollection<HomeworkDocument>("homework");
    const homeworkDocs = await homework
      .find({
        classId: { $in: classIds },
        status: "ACTIVE",
      })
      .sort({ dueDate: 1 })
      .toArray();

    if (homeworkDocs.length === 0) {
      return { success: true, data: [] };
    }

    // Get the student's submissions for these homework items
    const submissions = await getCollection<SubmissionDocument>("submissions");
    const studentSubmissions = await submissions
      .find({
        homeworkId: { $in: homeworkDocs.map((hw) => hw._id) },
        studentId: new ObjectId(studentId),
      })
      .toArray();

    // Create a map of homeworkId -> submission
    const submissionMap = new Map<string, SubmissionDocument>();
    for (const sub of studentSubmissions) {
      submissionMap.set(sub.homeworkId.toHexString(), sub);
    }

    // Attach submission status to each homework
    const result = homeworkDocs.map((hw) => ({
      ...hw,
      submission: submissionMap.get(hw._id.toHexString()),
    }));

    return { success: true, data: result };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch student homework";
    return { success: false, error: message };
  }
}
