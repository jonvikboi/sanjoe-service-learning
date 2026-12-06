import { ObjectId } from "mongodb";
import { getCollection } from "@/lib/db/collections";
import {
  requireAuthSession,
  requireSubmissionAccess,
  requireClassAccess,
  getTeacherClassIds,
} from "@/lib/permissions/authorization";
import {
  submissionSchema,
  gradeSubmissionSchema,
  validateInput,
  type SubmissionInput,
  type GradeSubmissionInput,
} from "@/lib/validators/schemas";
import type {
  SubmissionDocument,
  HomeworkDocument,
  ActionResult,
} from "@/types/database";

/* -------------------------------------------------------------------------- */
/*                      Submissions Service                                    */
/*  CRUD operations for student homework submissions.                          */
/*  Enforces: Student A → own submission only                                  */
/*            Teacher → submissions for assigned classes only                   */
/* -------------------------------------------------------------------------- */

/**
 * Creates (submits) a homework submission.
 * Only students enrolled in the homework's class can submit.
 * Each student can submit only once per homework (enforced by unique index).
 */
export async function createSubmission(
  input: SubmissionInput
): Promise<ActionResult<SubmissionDocument>> {
  try {
    const session = await requireAuthSession();
    if (session.role !== "STUDENT") {
      return { success: false, error: "Only students can submit homework." };
    }

    const validation = validateInput(submissionSchema, input);
    if (!validation.success) {
      return { success: false, error: validation.error, errors: validation.errors };
    }
    const data = validation.data;

    // Verify the homework exists
    const homework = await getCollection<HomeworkDocument>("homework");
    const hw = await homework.findOne({ _id: new ObjectId(data.homeworkId) });
    if (!hw) {
      return { success: false, error: "Homework not found." };
    }

    // Verify student is enrolled in the homework's class
    await requireClassAccess(session.id, hw.classId.toHexString(), session.role);

    // Check if the homework is still active
    if (hw.status !== "ACTIVE") {
      return { success: false, error: "This homework is no longer accepting submissions." };
    }

    const submissions = await getCollection<SubmissionDocument>("submissions");
    const now = new Date();

    // Determine if the submission is late
    const isLate = now > hw.dueDate;

    const doc: Omit<SubmissionDocument, "_id"> = {
      homeworkId: new ObjectId(data.homeworkId),
      studentId: new ObjectId(session.id),
      fileId: data.fileId ? new ObjectId(data.fileId) : undefined,
      fileName: data.fileName,
      fileSize: data.fileSize,
      fileMimeType: data.fileMimeType,
      notes: data.notes,
      submittedAt: now,
      status: isLate ? "LATE" : "SUBMITTED",
      createdAt: now,
      updatedAt: now,
    };

    const result = await submissions.insertOne(doc as SubmissionDocument);

    return {
      success: true,
      data: { ...doc, _id: result.insertedId } as SubmissionDocument,
    };
  } catch (error) {
    // Handle duplicate submission (unique index violation)
    if (error instanceof Error && error.message.includes("duplicate key")) {
      return { success: false, error: "You have already submitted this homework." };
    }
    const message = error instanceof Error ? error.message : "Failed to create submission";
    return { success: false, error: message };
  }
}

/**
 * Retrieves a single submission by ID.
 * Students can only access their own submissions.
 * Teachers can only access submissions for their assigned classes.
 */
export async function getSubmission(
  submissionId: string
): Promise<ActionResult<SubmissionDocument>> {
  try {
    const session = await requireAuthSession();

    // requireSubmissionAccess verifies ownership/assignment and returns the doc
    const submission = await requireSubmissionAccess(
      session.id,
      session.role,
      submissionId
    );

    return { success: true, data: submission };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch submission";
    return { success: false, error: message };
  }
}

/**
 * Retrieves all submissions visible to a teacher.
 * Can optionally be filtered by homeworkId.
 * Teachers only see submissions from their assigned classes.
 */
export async function getTeacherSubmissions(
  teacherId: string,
  filters?: {
    homeworkId?: string;
    classId?: string;
    status?: string;
    limit?: number;
    skip?: number;
  }
): Promise<ActionResult<SubmissionDocument[]>> {
  try {
    const session = await requireAuthSession();
    if (session.role !== "TEACHER" && session.role !== "ADMIN") {
      return { success: false, error: "Only teachers can view submissions." };
    }

    // Teachers can only view their own submissions list
    if (session.role === "TEACHER" && session.id !== teacherId) {
      return { success: false, error: "You can only view your own class submissions." };
    }

    // If filtering by specific homework, verify the teacher is assigned
    if (filters?.homeworkId) {
      const homework = await getCollection<HomeworkDocument>("homework");
      const hw = await homework.findOne({
        _id: new ObjectId(filters.homeworkId),
      });

      if (!hw) {
        return { success: false, error: "Homework not found." };
      }

      if (session.role === "TEACHER") {
        await requireClassAccess(session.id, hw.classId.toHexString(), session.role);
      }

      // Get submissions for this specific homework
      const submissions = await getCollection<SubmissionDocument>("submissions");
      const query: Record<string, unknown> = {
        homeworkId: new ObjectId(filters.homeworkId),
      };
      if (filters.status) query.status = filters.status;

      const docs = await submissions
        .find(query)
        .sort({ submittedAt: -1 })
        .skip(filters.skip ?? 0)
        .limit(filters.limit ?? 100)
        .toArray();

      return { success: true, data: docs };
    }

    // Otherwise, get submissions across all assigned classes
    const classIds = await getTeacherClassIds(teacherId);
    if (classIds.length === 0) {
      return { success: true, data: [] };
    }

    // Get all homework for the teacher's assigned classes
    const homework = await getCollection<HomeworkDocument>("homework");
    const hwQuery: Record<string, unknown> = {
      classId: { $in: classIds },
    };
    if (filters?.classId) {
      hwQuery.classId = new ObjectId(filters.classId);
    }

    const homeworkDocs = await homework.find(hwQuery).toArray();

    if (homeworkDocs.length === 0) {
      return { success: true, data: [] };
    }

    const homeworkIds = homeworkDocs.map((hw) => hw._id);

    // Get all submissions for those homework items
    const submissions = await getCollection<SubmissionDocument>("submissions");
    const subQuery: Record<string, unknown> = {
      homeworkId: { $in: homeworkIds },
    };
    if (filters?.status) subQuery.status = filters.status;

    const docs = await submissions
      .find(subQuery)
      .sort({ submittedAt: -1 })
      .skip(filters?.skip ?? 0)
      .limit(filters?.limit ?? 100)
      .toArray();

    return { success: true, data: docs };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch submissions";
    return { success: false, error: message };
  }
}

/**
 * Grades a submission. Only the teacher assigned to the homework's class can grade.
 */
export async function gradeSubmission(
  submissionId: string,
  input: GradeSubmissionInput
): Promise<ActionResult<SubmissionDocument>> {
  try {
    const session = await requireAuthSession();
    if (session.role !== "TEACHER" && session.role !== "ADMIN") {
      return { success: false, error: "Only teachers can grade submissions." };
    }

    const validation = validateInput(gradeSubmissionSchema, input);
    if (!validation.success) {
      return { success: false, error: validation.error, errors: validation.errors };
    }
    const data = validation.data;

    // Verify teacher has access to this submission
    const submission = await requireSubmissionAccess(
      session.id,
      session.role,
      submissionId
    );

    const submissions = await getCollection<SubmissionDocument>("submissions");
    const result = await submissions.findOneAndUpdate(
      { _id: submission._id },
      {
        $set: {
          gradeScore: data.gradeScore,
          feedback: data.feedback,
          status: data.status,
          reviewedAt: new Date(),
          reviewedBy: new ObjectId(session.id),
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" }
    );

    if (!result) {
      return { success: false, error: "Failed to grade submission." };
    }

    return { success: true, data: result };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to grade submission";
    return { success: false, error: message };
  }
}
