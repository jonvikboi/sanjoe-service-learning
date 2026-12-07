import { z } from "zod";

/**
 * Helper to convert Zod issues into a clean field-error map compatible with React forms.
 */
export function extractZodFieldErrors(error: z.ZodError): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path[0]?.toString() || "_form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = [];
    }
    fieldErrors[key].push(issue.message);
  }
  return fieldErrors;
}

/**
 * Student Homework Submission
 */
export const SubmitHomeworkSchema = z.object({
  homeworkId: z.string().min(1, "Homework identifier is required"),
  submissionLink: z
    .string()
    .trim()
    .min(3, "Please enter a valid file name or link to your work")
    .max(300, "Submission link or reference is too long"),
  attachmentName: z.string().trim().max(140).optional(),
  studentNote: z.string().trim().max(500, "Note cannot exceed 500 characters").optional(),
});
export type SubmitHomeworkInput = z.infer<typeof SubmitHomeworkSchema>;

/**
 * Student Study Planner Task
 */
export const StudyTaskSchema = z.object({
  subject: z.string().trim().min(2, "Please select a subject").max(60),
  topic: z
    .string()
    .trim()
    .min(3, "Task topic must be at least 3 characters")
    .max(160, "Task topic cannot exceed 160 characters"),
  scheduledDate: z.string().trim().min(1, "Please select a due date"),
  durationMinutes: z.coerce
    .number()
    .int()
    .min(5, "Minimum duration is 5 minutes")
    .max(240, "Maximum duration per session is 240 minutes"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
});
export type StudyTaskInput = z.infer<typeof StudyTaskSchema>;

/**
 * Teacher Homework Creation / Editing
 * Exact fields: Title, Description, Subject, Class, Due Date, Attachment
 */
export const TeacherHomeworkSchema = z.object({
  id: z.string().optional(),
  title: z
    .string()
    .trim()
    .min(4, "Title must be at least 4 characters")
    .max(140, "Title cannot exceed 140 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(1000, "Description cannot exceed 1000 characters"),
  subject: z.string().trim().min(2, "Subject is required").max(60),
  className: z.string().trim().min(2, "Class is required").max(60),
  dueDate: z.string().trim().min(2, "Due Date is required").max(60),
  attachment: z.string().trim().max(240, "Attachment reference too long").optional(),
});
export type TeacherHomeworkInput = z.infer<typeof TeacherHomeworkSchema>;

/**
 * Teacher Submission Grading
 */
export const GradeSubmissionSchema = z.object({
  submissionId: z.string().min(1, "Submission ID is required"),
  gradeScore: z
    .string()
    .trim()
    .min(1, "Please enter a score (e.g. 18 / 20)")
    .max(30, "Score format too long"),
  feedback: z
    .string()
    .trim()
    .min(3, "Please provide brief constructive feedback")
    .max(500, "Feedback cannot exceed 500 characters"),
  status: z.enum(["SUBMITTED", "LATE", "REVIEWED"]),
});
export type GradeSubmissionInput = z.infer<typeof GradeSubmissionSchema>;

/**
 * Teacher Notes Repository
 */
export const NoteResourceSchema = z.object({
  title: z.string().trim().min(4, "Note title must be at least 4 characters").max(140),
  subject: z.string().trim().min(2, "Subject is required").max(60),
  chapter: z.string().trim().min(2, "Chapter name is required").max(80),
  grade: z.string().trim().min(2, "Class/Grade is required").max(40),
  fileSize: z.string().trim().min(2, "File size/type is required").max(30),
  fileType: z.enum(["pdf", "doc", "sheet"]).default("pdf"),
  summary: z.string().trim().min(6, "Provide a brief summary for students").max(400),
});
export type NoteResourceInput = z.infer<typeof NoteResourceSchema>;

/**
 * Teacher Announcements
 */
export const AnnouncementSchema = z.object({
  title: z.string().trim().min(4, "Announcement title must be at least 4 characters").max(140),
  content: z.string().trim().min(10, "Message body must be at least 10 characters").max(1000),
  priority: z.enum(["NORMAL", "HIGH", "URGENT"]),
  targetRole: z.enum(["ALL", "STUDENT", "TEACHER"]),
});
export type AnnouncementInput = z.infer<typeof AnnouncementSchema>;

/**
 * Educational Content (Teacher & Admin)
 */
export const EducationalContentSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(4, "Title must be at least 4 characters").max(140),
  category: z.enum([
    "Science Curiosity",
    "Study Strategy",
    "Wellness",
    "General Knowledge",
    "Math Concept",
  ]),
  targetGrade: z.string().trim().min(2, "Target grade is required").max(40),
  summary: z.string().trim().min(8, "Summary must be at least 8 characters").max(300),
  body: z.string().trim().min(15, "Article body must be at least 15 characters").max(2000),
  status: z.enum(["PUBLISHED", "DRAFT"]),
});
export type EducationalContentInput = z.infer<typeof EducationalContentSchema>;

/**
 * Admin Student Directory CRUD
 */
export const AdminStudentSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Student name is required").max(80),
  email: z.string().trim().email("Valid school email is required").toLowerCase(),
  rollNumber: z.string().trim().min(2, "Roll number is required").max(20),
  grade: z.string().trim().min(2, "Grade is required").max(30),
  section: z.string().trim().min(1, "Section is required").max(20),
  guardianName: z.string().trim().min(2, "Guardian name is required").max(80),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});
export type AdminStudentInput = z.infer<typeof AdminStudentSchema>;

/**
 * Admin Teacher Directory CRUD
 */
export const AdminTeacherSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Faculty name is required").max(80),
  email: z.string().trim().email("Valid school email is required").toLowerCase(),
  employeeId: z.string().trim().min(2, "Employee ID is required").max(24),
  department: z.string().trim().min(2, "Department is required").max(60),
  designation: z.string().trim().min(2, "Designation is required").max(80),
  subjects: z.string().trim().min(2, "Enter at least one subject"),
  assignedClasses: z.string().trim().min(2, "Enter at least one assigned class"),
  status: z.enum(["ACTIVE", "ON_LEAVE"]),
});
export type AdminTeacherInput = z.infer<typeof AdminTeacherSchema>;

/**
 * Admin Class CRUD
 */
export const AdminClassSchema = z.object({
  id: z.string().optional(),
  grade: z.string().trim().min(2, "Grade is required").max(30),
  section: z.string().trim().min(1, "Section is required").max(30),
  name: z.string().trim().min(3, "Class label is required").max(80),
  studentCount: z.coerce.number().int().min(1, "Must be at least 1").max(120),
  classTeacher: z.string().trim().min(2, "Class teacher is required").max(80),
  academicYear: z.string().trim().min(4, "Academic year is required").max(20),
});
export type AdminClassInput = z.infer<typeof AdminClassSchema>;

/**
 * Admin Subject CRUD
 */
export const AdminSubjectSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Subject name is required").max(60),
  code: z.string().trim().min(2, "Subject code is required").max(20),
  grade: z.string().trim().min(2, "Grade is required").max(30),
  department: z.string().trim().min(2, "Department is required").max(40),
  leadTeacher: z.string().trim().min(2, "Lead teacher is required").max(80),
  chaptersCount: z.coerce.number().int().min(1, "At least 1 chapter").max(50),
  status: z.enum(["ACTIVE", "ARCHIVED"]),
});
export type AdminSubjectInput = z.infer<typeof AdminSubjectSchema>;
