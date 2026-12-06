import { ObjectId } from "mongodb";
import { getCollection } from "@/lib/db/collections";
import { requireAuthSession } from "@/lib/permissions/authorization";
import {
  studyPlanSchema,
  studyTaskSchema,
  validateInput,
  type StudyPlanInput,
  type StudyTaskInput,
} from "@/lib/validators/schemas";
import type {
  StudyPlanDocument,
  StudyTaskDocument,
  ActionResult,
} from "@/types/database";

/* -------------------------------------------------------------------------- */
/*                       Study Planner Persistence                             */
/*  Provides MongoDB persistence for studyPlans and studyTasks collections.    */
/*  Note: Deterministic scheduling/generation logic belongs to Member 5.       */
/* -------------------------------------------------------------------------- */

/**
 * Saves (creates) a new study plan for the authenticated student.
 * Deactivates any previously active plans for the student if desired, or stores as active.
 */
export async function saveStudyPlan(
  input: StudyPlanInput
): Promise<ActionResult<StudyPlanDocument>> {
  try {
    const session = await requireAuthSession();
    if (session.role !== "STUDENT" && session.role !== "ADMIN") {
      return { success: false, error: "Only students can save study plans." };
    }

    const validation = validateInput(studyPlanSchema, input);
    if (!validation.success) {
      return { success: false, error: validation.error, errors: validation.errors };
    }
    const data = validation.data;

    const studyPlans = await getCollection<StudyPlanDocument>("studyPlans");
    const studentObjectId = new ObjectId(session.id);
    const now = new Date();

    // Mark existing active plans as inactive before creating the new active plan
    await studyPlans.updateMany(
      { studentId: studentObjectId, isActive: true },
      { $set: { isActive: false, updatedAt: now } }
    );

    const doc: Omit<StudyPlanDocument, "_id"> = {
      studentId: studentObjectId,
      title: data.title,
      examDate: data.examDate ? new Date(data.examDate) : undefined,
      subjects: data.subjects.map((sub) => ({
        subjectId: new ObjectId(sub.subjectId),
        subjectName: sub.subjectName,
        weight: sub.weight,
      })),
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    const result = await studyPlans.insertOne(doc as StudyPlanDocument);

    return {
      success: true,
      data: { ...doc, _id: result.insertedId } as StudyPlanDocument,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to save study plan";
    return { success: false, error: message };
  }
}

/**
 * Retrieves the active study plan for a student.
 */
export async function getStudentStudyPlan(
  studentId: string
): Promise<ActionResult<StudyPlanDocument | null>> {
  try {
    const session = await requireAuthSession();
    if (session.role === "STUDENT" && session.id !== studentId) {
      return { success: false, error: "You can only access your own study plan." };
    }

    const studyPlans = await getCollection<StudyPlanDocument>("studyPlans");
    const plan = await studyPlans.findOne(
      { studentId: new ObjectId(studentId), isActive: true },
      { sort: { createdAt: -1 } }
    );

    return { success: true, data: plan };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch study plan";
    return { success: false, error: message };
  }
}

/**
 * Creates a single study task under a study plan.
 */
export async function createStudyTask(
  input: StudyTaskInput
): Promise<ActionResult<StudyTaskDocument>> {
  try {
    const session = await requireAuthSession();
    if (session.role !== "STUDENT" && session.role !== "ADMIN") {
      return { success: false, error: "Only students can create study tasks." };
    }

    const validation = validateInput(studyTaskSchema, input);
    if (!validation.success) {
      return { success: false, error: validation.error, errors: validation.errors };
    }
    const data = validation.data;

    // Verify plan exists and belongs to the student
    const studyPlans = await getCollection<StudyPlanDocument>("studyPlans");
    const plan = await studyPlans.findOne({ _id: new ObjectId(data.planId) });
    if (!plan) {
      return { success: false, error: "Study plan not found." };
    }
    if (session.role === "STUDENT" && plan.studentId.toHexString() !== session.id) {
      return { success: false, error: "You can only add tasks to your own study plan." };
    }

    const studyTasks = await getCollection<StudyTaskDocument>("studyTasks");
    const now = new Date();

    const doc: Omit<StudyTaskDocument, "_id"> = {
      planId: new ObjectId(data.planId),
      studentId: plan.studentId,
      subjectId: new ObjectId(data.subjectId),
      subjectName: data.subjectName,
      topic: data.topic,
      scheduledDate: new Date(data.scheduledDate),
      durationMinutes: data.durationMinutes,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };

    const result = await studyTasks.insertOne(doc as StudyTaskDocument);

    return {
      success: true,
      data: { ...doc, _id: result.insertedId } as StudyTaskDocument,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create study task";
    return { success: false, error: message };
  }
}

/**
 * Batch inserts generated study tasks for a study plan.
 * Designed for Member 5's planner generator to persist a schedule in one round-trip.
 */
export async function createStudyTasksBatch(
  planId: string,
  tasks: Omit<StudyTaskInput, "planId">[]
): Promise<ActionResult<StudyTaskDocument[]>> {
  try {
    const session = await requireAuthSession();
    if (session.role !== "STUDENT" && session.role !== "ADMIN") {
      return { success: false, error: "Only students can save study tasks." };
    }

    if (tasks.length === 0) {
      return { success: true, data: [] };
    }

    // Validate each task
    for (const task of tasks) {
      const validation = validateInput(studyTaskSchema, { ...task, planId });
      if (!validation.success) {
        return { success: false, error: validation.error, errors: validation.errors };
      }
    }

    const studyPlans = await getCollection<StudyPlanDocument>("studyPlans");
    const plan = await studyPlans.findOne({ _id: new ObjectId(planId) });
    if (!plan) {
      return { success: false, error: "Study plan not found." };
    }
    if (session.role === "STUDENT" && plan.studentId.toHexString() !== session.id) {
      return { success: false, error: "You can only add tasks to your own study plan." };
    }

    const studyTasks = await getCollection<StudyTaskDocument>("studyTasks");
    const now = new Date();

    const docs: Omit<StudyTaskDocument, "_id">[] = tasks.map((task) => ({
      planId: new ObjectId(planId),
      studentId: plan.studentId,
      subjectId: new ObjectId(task.subjectId),
      subjectName: task.subjectName,
      topic: task.topic,
      scheduledDate: new Date(task.scheduledDate),
      durationMinutes: task.durationMinutes,
      completed: false,
      createdAt: now,
      updatedAt: now,
    }));

    const result = await studyTasks.insertMany(docs as StudyTaskDocument[]);
    const insertedDocs = docs.map((doc, idx) => ({
      ...doc,
      _id: result.insertedIds[idx],
    })) as StudyTaskDocument[];

    return { success: true, data: insertedDocs };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to save study tasks";
    return { success: false, error: message };
  }
}

/**
 * Retrieves study tasks for a student, optionally filtered by planId.
 */
export async function getStudentStudyTasks(
  studentId: string,
  planId?: string
): Promise<ActionResult<StudyTaskDocument[]>> {
  try {
    const session = await requireAuthSession();
    if (session.role === "STUDENT" && session.id !== studentId) {
      return { success: false, error: "You can only access your own study tasks." };
    }

    const query: Record<string, unknown> = {
      studentId: new ObjectId(studentId),
    };
    if (planId) {
      query.planId = new ObjectId(planId);
    }

    const studyTasks = await getCollection<StudyTaskDocument>("studyTasks");
    const docs = await studyTasks
      .find(query)
      .sort({ scheduledDate: 1 })
      .toArray();

    return { success: true, data: docs };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch study tasks";
    return { success: false, error: message };
  }
}

/**
 * Updates the completion status of a study task.
 */
export async function updateStudyTaskStatus(
  taskId: string,
  completed: boolean
): Promise<ActionResult<StudyTaskDocument>> {
  try {
    const session = await requireAuthSession();
    const studyTasks = await getCollection<StudyTaskDocument>("studyTasks");

    const existing = await studyTasks.findOne({ _id: new ObjectId(taskId) });
    if (!existing) {
      return { success: false, error: "Study task not found." };
    }

    if (session.role === "STUDENT" && existing.studentId.toHexString() !== session.id) {
      return { success: false, error: "You can only update your own study tasks." };
    }

    const now = new Date();
    const result = await studyTasks.findOneAndUpdate(
      { _id: new ObjectId(taskId) },
      {
        $set: {
          completed,
          completedAt: completed ? now : undefined,
          updatedAt: now,
        },
      },
      { returnDocument: "after" }
    );

    if (!result) {
      return { success: false, error: "Failed to update study task." };
    }

    return { success: true, data: result };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update study task";
    return { success: false, error: message };
  }
}

/**
 * Deletes a study plan and all its associated tasks.
 */
export async function deleteStudyPlan(planId: string): Promise<ActionResult> {
  try {
    const session = await requireAuthSession();
    const studyPlans = await getCollection<StudyPlanDocument>("studyPlans");

    const plan = await studyPlans.findOne({ _id: new ObjectId(planId) });
    if (!plan) {
      return { success: false, error: "Study plan not found." };
    }

    if (session.role === "STUDENT" && plan.studentId.toHexString() !== session.id) {
      return { success: false, error: "You can only delete your own study plan." };
    }

    const studyTasks = await getCollection<StudyTaskDocument>("studyTasks");
    await studyTasks.deleteMany({ planId: new ObjectId(planId) });
    await studyPlans.deleteOne({ _id: new ObjectId(planId) });

    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete study plan";
    return { success: false, error: message };
  }
}
