import { z } from "zod";

/* -------------------------------------------------------------------------- */
/*                    SadanLearn Backend Validation Schemas                     */
/*  Zod schemas for all backend service operations as specified in             */
/*  04_Backend_MongoDB.md                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Helper: validates a string that should be a valid MongoDB ObjectId hex string.
 */
const objectIdString = z
  .string()
  .min(1, "ID is required")
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ID format");

/* ----------------------------- Notes Schema ------------------------------- */

export const createNoteSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title must be at most 200 characters"),
  description: z
    .string()
    .trim()
    .max(2000, "Description must be at most 2000 characters")
    .optional(),
  classId: objectIdString,
  subjectId: objectIdString,
  chapter: z
    .string()
    .trim()
    .max(100, "Chapter name must be at most 100 characters")
    .optional(),
  fileId: objectIdString.optional(),
  fileName: z.string().trim().max(255).optional(),
  fileSize: z.number().int().nonnegative().optional(),
  fileMimeType: z.string().trim().max(100).optional(),
});

export type CreateNoteInput = z.infer<typeof createNoteSchema>;

export const updateNoteSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title must be at most 200 characters")
    .optional(),
  description: z
    .string()
    .trim()
    .max(2000, "Description must be at most 2000 characters")
    .optional(),
  chapter: z
    .string()
    .trim()
    .max(100, "Chapter name must be at most 100 characters")
    .optional(),
  fileId: objectIdString.optional(),
  fileName: z.string().trim().max(255).optional(),
  fileSize: z.number().int().nonnegative().optional(),
  fileMimeType: z.string().trim().max(100).optional(),
});

export type UpdateNoteInput = z.infer<typeof updateNoteSchema>;

/* --------------------------- Homework Schema ------------------------------ */

export const createHomeworkSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(300, "Title must be at most 300 characters"),
  instructions: z
    .string()
    .trim()
    .min(1, "Instructions are required")
    .max(5000, "Instructions must be at most 5000 characters"),
  classId: objectIdString,
  subjectId: objectIdString,
  dueDate: z
    .string()
    .min(1, "Due date is required")
    .datetime({ message: "Due date must be a valid ISO date" }),
  attachmentFileId: objectIdString.optional(),
  attachmentFileName: z.string().trim().max(255).optional(),
  attachmentFileSize: z.number().int().nonnegative().optional(),
});

export type CreateHomeworkInput = z.infer<typeof createHomeworkSchema>;

export const updateHomeworkSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(300, "Title must be at most 300 characters")
    .optional(),
  instructions: z
    .string()
    .trim()
    .min(1, "Instructions are required")
    .max(5000, "Instructions must be at most 5000 characters")
    .optional(),
  dueDate: z
    .string()
    .datetime({ message: "Due date must be a valid ISO date" })
    .optional(),
  status: z.enum(["ACTIVE", "CLOSED", "ARCHIVED"]).optional(),
  attachmentFileId: objectIdString.optional(),
  attachmentFileName: z.string().trim().max(255).optional(),
  attachmentFileSize: z.number().int().nonnegative().optional(),
});

export type UpdateHomeworkInput = z.infer<typeof updateHomeworkSchema>;

/* -------------------------- Submission Schema ----------------------------- */

export const submissionSchema = z.object({
  homeworkId: objectIdString,
  fileId: objectIdString.optional(),
  fileName: z.string().trim().max(255).optional(),
  fileSize: z.number().int().nonnegative().optional(),
  fileMimeType: z.string().trim().max(100).optional(),
  notes: z
    .string()
    .trim()
    .max(2000, "Notes must be at most 2000 characters")
    .optional(),
});

export type SubmissionInput = z.infer<typeof submissionSchema>;

export const gradeSubmissionSchema = z.object({
  gradeScore: z
    .string()
    .trim()
    .max(20, "Grade must be at most 20 characters")
    .optional(),
  feedback: z
    .string()
    .trim()
    .max(2000, "Feedback must be at most 2000 characters")
    .optional(),
  status: z.enum(["REVIEWED"]),
});

export type GradeSubmissionInput = z.infer<typeof gradeSubmissionSchema>;

/* ------------------------- Announcement Schema ---------------------------- */

export const announcementSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(300, "Title must be at most 300 characters"),
  content: z
    .string()
    .trim()
    .min(1, "Content is required")
    .max(5000, "Content must be at most 5000 characters"),
  priority: z.enum(["NORMAL", "HIGH", "URGENT"]).default("NORMAL"),
  targetType: z.enum(["ALL", "CLASS", "SUBJECT"]),
  targetId: objectIdString.optional(),
  expiresAt: z
    .string()
    .datetime({ message: "Expiry must be a valid ISO date" })
    .optional(),
}).refine(
  (data) => {
    // If targeting CLASS or SUBJECT, a targetId is required
    if (data.targetType !== "ALL" && !data.targetId) {
      return false;
    }
    return true;
  },
  {
    message: "targetId is required when targeting a CLASS or SUBJECT",
    path: ["targetId"],
  }
);

export type AnnouncementInput = z.infer<typeof announcementSchema>;

/* -------------------------- Study Plan Schema ----------------------------- */

export const studyPlanSubjectSchema = z.object({
  subjectId: objectIdString,
  subjectName: z
    .string()
    .trim()
    .min(1, "Subject name is required")
    .max(100),
  weight: z
    .number()
    .min(0, "Weight must be non-negative")
    .max(100, "Weight must be at most 100"),
});

export const studyPlanSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title must be at most 200 characters"),
  examDate: z
    .string()
    .datetime({ message: "Exam date must be a valid ISO date" })
    .optional(),
  subjects: z
    .array(studyPlanSubjectSchema)
    .min(1, "At least one subject is required")
    .max(20, "At most 20 subjects allowed"),
});

export type StudyPlanInput = z.infer<typeof studyPlanSchema>;

export const studyTaskSchema = z.object({
  planId: objectIdString,
  subjectId: objectIdString,
  subjectName: z.string().trim().min(1).max(100),
  topic: z
    .string()
    .trim()
    .min(1, "Topic is required")
    .max(300, "Topic must be at most 300 characters"),
  scheduledDate: z
    .string()
    .min(1, "Scheduled date is required")
    .datetime({ message: "Scheduled date must be a valid ISO date" }),
  durationMinutes: z
    .number()
    .int()
    .min(5, "Duration must be at least 5 minutes")
    .max(480, "Duration must be at most 8 hours"),
});

export type StudyTaskInput = z.infer<typeof studyTaskSchema>;

/* -------------------------------------------------------------------------- */
/*                         Validation Helper                                   */
/* -------------------------------------------------------------------------- */

/**
 * Validates input data against a Zod schema and returns a typed result.
 * Use this in Server Actions to validate incoming data before processing.
 */
export function validateInput<T>(
  schema: z.ZodType<T>,
  data: unknown
): { success: true; data: T } | { success: false; error: string; errors: Record<string, string[]> } {
  const result = schema.safeParse(data);

  if (result.success) {
    return { success: true, data: result.data };
  }

  const fieldErrors: Record<string, string[]> = {};
  for (const issue of result.error.issues) {
    const path = issue.path.join(".") || "_root";
    if (!fieldErrors[path]) {
      fieldErrors[path] = [];
    }
    fieldErrors[path].push(issue.message);
  }

  return {
    success: false,
    error: "Validation failed",
    errors: fieldErrors,
  };
}
