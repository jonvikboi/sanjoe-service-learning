import { ObjectId } from "mongodb";

/* -------------------------------------------------------------------------- */
/*                     SadanLearn MongoDB Document Types                       */
/*  All 20 collections defined with BSON ObjectId references and Date fields   */
/* -------------------------------------------------------------------------- */

/** Common base fields present on every document */
export interface BaseDocument {
  _id: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

/* --------------------------------- Users ---------------------------------- */

export type UserRole = "STUDENT" | "TEACHER" | "ADMIN";

export interface UserDocument extends BaseDocument {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  avatarUrl?: string;
  isActive: boolean;
}

/* ------------------------------- Students --------------------------------- */

export interface StudentDocument extends BaseDocument {
  userId: ObjectId;
  rollNumber: string;
  grade: number;
  section: string;
  guardianName?: string;
  guardianPhone?: string;
}

/* ------------------------------- Teachers --------------------------------- */

export interface TeacherDocument extends BaseDocument {
  userId: ObjectId;
  employeeId?: string;
  designation?: string;
  department?: string;
  qualifications?: string[];
}

/* -------------------------------- Classes --------------------------------- */

export interface ClassDocument extends BaseDocument {
  grade: number;
  section: string;
  name: string;
  classTeacherId?: ObjectId;
  academicYear: string;
  studentCount: number;
}

/* ------------------------------- Subjects --------------------------------- */

export interface SubjectDocument extends BaseDocument {
  name: string;
  code: string;
  grade: number;
  description?: string;
  color?: string;
  iconName?: string;
}

/* ------------------------------ Enrollments ------------------------------- */

export interface EnrollmentDocument extends BaseDocument {
  studentId: ObjectId;
  classId: ObjectId;
  academicYear: string;
  enrolledAt: Date;
  isActive: boolean;
}

/* ------------------------- Teacher Assignments ---------------------------- */

export interface TeacherAssignmentDocument extends BaseDocument {
  teacherId: ObjectId;
  classId: ObjectId;
  subjectId: ObjectId;
  academicYear: string;
  isActive: boolean;
}

/* --------------------------------- Notes ---------------------------------- */

export interface NoteDocument extends BaseDocument {
  title: string;
  description?: string;
  teacherId: ObjectId;
  classId: ObjectId;
  subjectId: ObjectId;
  chapter?: string;
  fileId?: ObjectId;        // GridFS file reference
  fileName?: string;
  fileSize?: number;         // bytes
  fileMimeType?: string;
  downloadsCount: number;
}

/* -------------------------------- Homework -------------------------------- */

export type HomeworkStatus = "ACTIVE" | "CLOSED" | "ARCHIVED";

export interface HomeworkDocument extends BaseDocument {
  title: string;
  instructions: string;
  teacherId: ObjectId;
  classId: ObjectId;
  subjectId: ObjectId;
  dueDate: Date;
  status: HomeworkStatus;
  attachmentFileId?: ObjectId;  // GridFS file reference
  attachmentFileName?: string;
  attachmentFileSize?: number;
  totalStudents?: number;
}

/* ------------------------------ Submissions ------------------------------- */

export type SubmissionStatus = "PENDING" | "SUBMITTED" | "LATE" | "REVIEWED";

export interface SubmissionDocument extends BaseDocument {
  homeworkId: ObjectId;
  studentId: ObjectId;
  fileId?: ObjectId;          // GridFS file reference
  fileName?: string;
  fileSize?: number;
  fileMimeType?: string;
  notes?: string;
  submittedAt: Date;
  status: SubmissionStatus;
  gradeScore?: string;
  feedback?: string;
  reviewedAt?: Date;
  reviewedBy?: ObjectId;
}

/* ----------------------------- Announcements ------------------------------ */

export type AnnouncementPriority = "NORMAL" | "HIGH" | "URGENT";
export type AnnouncementTargetType = "ALL" | "CLASS" | "SUBJECT";

export interface AnnouncementDocument extends BaseDocument {
  title: string;
  content: string;
  authorId: ObjectId;
  authorRole: UserRole;
  priority: AnnouncementPriority;
  targetType: AnnouncementTargetType;
  targetId?: ObjectId;        // classId or subjectId when targeting CLASS or SUBJECT
  expiresAt?: Date;
}

/* ----------------------------- Study Plans -------------------------------- */

export interface StudyPlanDocument extends BaseDocument {
  studentId: ObjectId;
  title: string;
  examDate?: Date;
  subjects: StudyPlanSubject[];
  isActive: boolean;
}

export interface StudyPlanSubject {
  subjectId: ObjectId;
  subjectName: string;
  weight: number;             // percentage weight for scheduling
}

/* ----------------------------- Study Tasks -------------------------------- */

export interface StudyTaskDocument extends BaseDocument {
  planId: ObjectId;
  studentId: ObjectId;
  subjectId: ObjectId;
  subjectName: string;
  topic: string;
  scheduledDate: Date;
  durationMinutes: number;
  completed: boolean;
  completedAt?: Date;
}

/* ------------------------- Educational Content ---------------------------- */

export type ContentType = "ARTICLE" | "VIDEO" | "QUIZ" | "RESOURCE";

export interface EducationalContentDocument extends BaseDocument {
  title: string;
  description: string;
  type: ContentType;
  subjectId?: ObjectId;
  grade?: number;
  contentUrl?: string;
  fileId?: ObjectId;          // GridFS file reference
  tags: string[];
  authorId: ObjectId;
  isPublished: boolean;
  viewCount: number;
}

/* --------------------------- Language Lessons ------------------------------ */

export type LanguageCode = "kannada" | "hindi" | "english";

export interface LanguageLessonDocument extends BaseDocument {
  language: LanguageCode;
  title: string;
  description: string;
  level: number;
  content: string;
  exercises?: LessonExercise[];
  authorId: ObjectId;
  isPublished: boolean;
}

export interface LessonExercise {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

/* -------------------------------- Quizzes --------------------------------- */

export interface QuizDocument extends BaseDocument {
  title: string;
  description?: string;
  subjectId: ObjectId;
  classId?: ObjectId;
  teacherId: ObjectId;
  timeLimitMinutes?: number;
  isPublished: boolean;
  totalQuestions: number;
  totalMarks: number;
}

/* ----------------------------- Quiz Questions ----------------------------- */

export type QuestionType = "MCQ" | "TRUE_FALSE" | "SHORT_ANSWER";

export interface QuizQuestionDocument extends BaseDocument {
  quizId: ObjectId;
  questionText: string;
  type: QuestionType;
  options?: string[];
  correctAnswer: string;
  marks: number;
  explanation?: string;
  orderIndex: number;
}

/* ----------------------------- Quiz Attempts ------------------------------ */

export interface QuizAttemptDocument extends BaseDocument {
  quizId: ObjectId;
  studentId: ObjectId;
  answers: QuizAnswer[];
  score: number;
  totalMarks: number;
  startedAt: Date;
  completedAt?: Date;
  timeTakenSeconds?: number;
}

export interface QuizAnswer {
  questionId: ObjectId;
  selectedAnswer: string;
  isCorrect: boolean;
  marksAwarded: number;
}

/* ------------------------- Career Opportunities --------------------------- */

export type OpportunityType = "SCHOLARSHIP" | "INTERNSHIP" | "COMPETITION" | "WORKSHOP" | "CAREER";

export interface CareerOpportunityDocument extends BaseDocument {
  title: string;
  description: string;
  type: OpportunityType;
  organization: string;
  eligibilityGrades?: number[];
  applicationUrl?: string;
  deadline?: Date;
  isActive: boolean;
  postedBy: ObjectId;
}

/* ------------------------------ AI Requests ------------------------------- */

export type AIRequestType = "MATH_SOLVER" | "LANGUAGE_HELP" | "STUDY_PLAN" | "CONTENT_GENERATION";

export interface AIRequestDocument extends BaseDocument {
  userId: ObjectId;
  type: AIRequestType;
  prompt: string;
  response?: string;
  provider: string;
  model?: string;
  tokensUsed?: number;
  durationMs?: number;
  status: "PENDING" | "COMPLETED" | "FAILED";
  errorMessage?: string;
}

/* -------------------------------------------------------------------------- */
/*                         Action Result Wrapper                               */
/* -------------------------------------------------------------------------- */

/** Standard result type for all backend service operations */
export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  errors?: Record<string, string[]>;
}
