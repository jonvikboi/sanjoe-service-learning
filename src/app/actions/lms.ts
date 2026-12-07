"use server";

import { revalidatePath } from "next/cache";
import {
  AdminStudentRecord,
  AdminSubjectRecord,
  AdminTeacherRecord,
  AnnouncementItem,
  ClassItem,
  EducationalContentItem,
  HomeworkItem,
  NoteItem,
  StudyTaskItem,
  SubmissionItem,
} from "@/types";
import {
  AdminClassSchema,
  AdminStudentSchema,
  AdminSubjectSchema,
  AdminTeacherSchema,
  AnnouncementSchema,
  EducationalContentSchema,
  extractZodFieldErrors,
  GradeSubmissionSchema,
  NoteResourceSchema,
  StudyTaskSchema,
  SubmitHomeworkSchema,
  TeacherHomeworkSchema,
} from "@/lib/validators/lms";
import {
  createStudyTask,
  createTeacherAnnouncement,
  createTeacherNote,
  deleteAdminClass,
  deleteAdminStudent,
  deleteAdminSubject,
  deleteAdminTeacher,
  deleteEducationalContent,
  deleteStudyTask,
  deleteTeacherAnnouncement,
  deleteTeacherHomework,
  deleteTeacherNote,
  gradeTeacherSubmission,
  submitStudentHomework,
  toggleStudyTask,
  upsertAdminClass,
  upsertAdminStudent,
  upsertAdminSubject,
  upsertAdminTeacher,
  upsertEducationalContent,
  upsertTeacherHomework,
} from "@/lib/services/lms-service";

export interface LmsActionResult<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

// ============================================================================
// STUDENT ACTIONS
// ============================================================================

export async function submitHomeworkAction(
  payload: unknown
): Promise<LmsActionResult<HomeworkItem>> {
  const parsed = SubmitHomeworkSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please review the highlighted fields before submitting.",
      fieldErrors: extractZodFieldErrors(parsed.error),
    };
  }

  const updated = await submitStudentHomework(parsed.data);
  if (!updated) {
    return { success: false, error: "Homework assignment was not found." };
  }

  revalidatePath("/student/homework");
  revalidatePath("/student/dashboard");
  return {
    success: true,
    data: updated,
    message: `Submitted "${updated.title}" successfully.`,
  };
}

export async function createStudyTaskAction(
  payload: unknown
): Promise<LmsActionResult<StudyTaskItem>> {
  const parsed = StudyTaskSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the task details and try again.",
      fieldErrors: extractZodFieldErrors(parsed.error),
    };
  }

  const created = await createStudyTask(parsed.data);
  revalidatePath("/student/planner");
  revalidatePath("/student/dashboard");
  return {
    success: true,
    data: created,
    message: "Added new study task to your planner.",
  };
}

export async function toggleStudyTaskAction(
  taskId: string
): Promise<LmsActionResult<StudyTaskItem>> {
  if (!taskId) {
    return { success: false, error: "Task ID is required." };
  }
  const updated = await toggleStudyTask(taskId);
  if (!updated) {
    return { success: false, error: "Study task not found." };
  }

  revalidatePath("/student/planner");
  revalidatePath("/student/dashboard");
  return {
    success: true,
    data: updated,
    message: updated.completed
      ? `Marked "${updated.topic}" as completed.`
      : `Reopened "${updated.topic}".`,
  };
}

export async function deleteStudyTaskAction(taskId: string): Promise<LmsActionResult<null>> {
  const removed = await deleteStudyTask(taskId);
  if (!removed) {
    return { success: false, error: "Study task could not be found." };
  }
  revalidatePath("/student/planner");
  return { success: true, data: null, message: "Study task removed from planner." };
}

// ============================================================================
// TEACHER ACTIONS
// ============================================================================

export async function saveTeacherHomeworkAction(
  payload: unknown
): Promise<LmsActionResult<HomeworkItem>> {
  const parsed = TeacherHomeworkSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please complete all required homework fields.",
      fieldErrors: extractZodFieldErrors(parsed.error),
    };
  }

  const saved = await upsertTeacherHomework(parsed.data);
  revalidatePath("/teacher/homework");
  revalidatePath("/teacher/dashboard");
  return {
    success: true,
    data: saved,
    message: parsed.data.id
      ? `Updated homework "${saved.title}".`
      : `Published homework "${saved.title}" to ${saved.grade}.`,
  };
}

export async function deleteTeacherHomeworkAction(id: string): Promise<LmsActionResult<null>> {
  const removed = await deleteTeacherHomework(id);
  if (!removed) {
    return { success: false, error: "Assignment was not found." };
  }
  revalidatePath("/teacher/homework");
  revalidatePath("/teacher/dashboard");
  return { success: true, data: null, message: "Assignment deleted." };
}

export async function gradeSubmissionAction(
  payload: unknown
): Promise<LmsActionResult<SubmissionItem>> {
  const parsed = GradeSubmissionSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please enter a valid score and feedback.",
      fieldErrors: extractZodFieldErrors(parsed.error),
    };
  }

  const updated = await gradeTeacherSubmission(parsed.data);
  if (!updated) {
    return { success: false, error: "Submission record not found." };
  }

  revalidatePath("/teacher/submissions");
  revalidatePath("/teacher/dashboard");
  return {
    success: true,
    data: updated,
    message: `Saved grade (${updated.gradeScore}) for ${updated.studentName}.`,
  };
}

export async function createTeacherNoteAction(
  payload: unknown
): Promise<LmsActionResult<NoteItem>> {
  const parsed = NoteResourceSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please complete all required note fields.",
      fieldErrors: extractZodFieldErrors(parsed.error),
    };
  }

  const created = await createTeacherNote(parsed.data);
  revalidatePath("/teacher/notes");
  revalidatePath("/student/notes");
  return {
    success: true,
    data: created,
    message: `Uploaded "${created.title}" to ${created.grade}.`,
  };
}

export async function deleteTeacherNoteAction(id: string): Promise<LmsActionResult<null>> {
  const removed = await deleteTeacherNote(id);
  if (!removed) {
    return { success: false, error: "Note could not be found." };
  }
  revalidatePath("/teacher/notes");
  revalidatePath("/student/notes");
  return { success: true, data: null, message: "Study note removed from repository." };
}

export async function createAnnouncementAction(
  payload: unknown
): Promise<LmsActionResult<AnnouncementItem>> {
  const parsed = AnnouncementSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the announcement title and message.",
      fieldErrors: extractZodFieldErrors(parsed.error),
    };
  }

  const created = await createTeacherAnnouncement(parsed.data);
  revalidatePath("/teacher/announcements");
  return {
    success: true,
    data: created,
    message: `Published announcement "${created.title}".`,
  };
}

export async function deleteAnnouncementAction(id: string): Promise<LmsActionResult<null>> {
  const removed = await deleteTeacherAnnouncement(id);
  if (!removed) {
    return { success: false, error: "Announcement not found." };
  }
  revalidatePath("/teacher/announcements");
  return { success: true, data: null, message: "Announcement deleted." };
}

export async function saveEducationalContentAction(
  payload: unknown
): Promise<LmsActionResult<EducationalContentItem>> {
  const parsed = EducationalContentSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please review the article details before saving.",
      fieldErrors: extractZodFieldErrors(parsed.error),
    };
  }

  const saved = await upsertEducationalContent(parsed.data);
  revalidatePath("/teacher/content");
  revalidatePath("/admin/content");
  return {
    success: true,
    data: saved,
    message: parsed.data.id
      ? `Updated content "${saved.title}".`
      : `Saved "${saved.title}" (${saved.status.toLowerCase()}).`,
  };
}

export async function deleteEducationalContentAction(id: string): Promise<LmsActionResult<null>> {
  const removed = await deleteEducationalContent(id);
  if (!removed) {
    return { success: false, error: "Content item not found." };
  }
  revalidatePath("/teacher/content");
  revalidatePath("/admin/content");
  return { success: true, data: null, message: "Educational content removed." };
}

// ============================================================================
// ADMIN ACTIONS
// ============================================================================

export async function saveAdminStudentAction(
  payload: unknown
): Promise<LmsActionResult<AdminStudentRecord>> {
  const parsed = AdminStudentSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please validate all student directory fields.",
      fieldErrors: extractZodFieldErrors(parsed.error),
    };
  }

  const saved = await upsertAdminStudent(parsed.data);
  revalidatePath("/admin/students");
  return {
    success: true,
    data: saved,
    message: parsed.data.id
      ? `Updated student record for ${saved.name}.`
      : `Enrolled ${saved.name} (${saved.rollNumber}).`,
  };
}

export async function deleteAdminStudentAction(id: string): Promise<LmsActionResult<null>> {
  const removed = await deleteAdminStudent(id);
  if (!removed) return { success: false, error: "Student record not found." };
  revalidatePath("/admin/students");
  return { success: true, data: null, message: "Student record deleted." };
}

export async function saveAdminTeacherAction(
  payload: unknown
): Promise<LmsActionResult<AdminTeacherRecord>> {
  const parsed = AdminTeacherSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please validate all faculty fields.",
      fieldErrors: extractZodFieldErrors(parsed.error),
    };
  }

  const subjects = parsed.data.subjects
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const assignedClasses = parsed.data.assignedClasses
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);

  const saved = await upsertAdminTeacher({
    ...parsed.data,
    subjects,
    assignedClasses,
  });
  revalidatePath("/admin/teachers");
  return {
    success: true,
    data: saved,
    message: parsed.data.id
      ? `Updated faculty profile for ${saved.name}.`
      : `Added ${saved.name} to Teaching Faculty.`,
  };
}

export async function deleteAdminTeacherAction(id: string): Promise<LmsActionResult<null>> {
  const removed = await deleteAdminTeacher(id);
  if (!removed) return { success: false, error: "Faculty record not found." };
  revalidatePath("/admin/teachers");
  return { success: true, data: null, message: "Faculty profile removed." };
}

export async function saveAdminClassAction(
  payload: unknown
): Promise<LmsActionResult<ClassItem>> {
  const parsed = AdminClassSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please validate all class fields.",
      fieldErrors: extractZodFieldErrors(parsed.error),
    };
  }

  const saved = await upsertAdminClass(parsed.data);
  revalidatePath("/admin/classes");
  return {
    success: true,
    data: saved,
    message: parsed.data.id
      ? `Updated class "${saved.name}".`
      : `Created class "${saved.name}".`,
  };
}

export async function deleteAdminClassAction(id: string): Promise<LmsActionResult<null>> {
  const removed = await deleteAdminClass(id);
  if (!removed) return { success: false, error: "Class record not found." };
  revalidatePath("/admin/classes");
  return { success: true, data: null, message: "Class record removed." };
}

export async function saveAdminSubjectAction(
  payload: unknown
): Promise<LmsActionResult<AdminSubjectRecord>> {
  const parsed = AdminSubjectSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please validate all subject fields.",
      fieldErrors: extractZodFieldErrors(parsed.error),
    };
  }

  const saved = await upsertAdminSubject(parsed.data);
  revalidatePath("/admin/subjects");
  return {
    success: true,
    data: saved,
    message: parsed.data.id
      ? `Updated subject "${saved.name}".`
      : `Added subject "${saved.name}" (${saved.code}).`,
  };
}

export async function deleteAdminSubjectAction(id: string): Promise<LmsActionResult<null>> {
  const removed = await deleteAdminSubject(id);
  if (!removed) return { success: false, error: "Subject record not found." };
  revalidatePath("/admin/subjects");
  return { success: true, data: null, message: "Subject removed from syllabus registry." };
}
