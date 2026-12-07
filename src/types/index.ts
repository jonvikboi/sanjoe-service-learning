export type UserRole = "STUDENT" | "TEACHER" | "ADMIN";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  grade?: string;
  section?: string;
  rollNumber?: string;
  designation?: string;
}

export interface SubjectItem {
  id: string;
  name: string;
  code: string;
  color: string;
  iconName: string;
  resourcesCount: number;
  grade: string;
  teacherName?: string;
}

export interface ClassItem {
  id: string;
  grade: string;
  section: string;
  name: string;
  studentCount: number;
  classTeacher: string;
  academicYear: string;
}

export interface NoteItem {
  id: string;
  title: string;
  subject: string;
  chapter: string;
  grade: string;
  teacherName: string;
  fileUrl?: string;
  fileSize: string;
  uploadedAt: string;
  downloadsCount: number;
  summary?: string;
  fileType?: "pdf" | "doc" | "sheet";
}

export type HomeworkStatus = "PENDING" | "SUBMITTED" | "LATE" | "REVIEWED" | "OVERDUE";

export interface HomeworkItem {
  id: string;
  title: string;
  subject: string;
  grade: string;
  dueDate: string;
  instructions: string;
  status?: HomeworkStatus;
  submissionCount?: number;
  totalStudents?: number;
  teacherName: string;
  hasAttachment?: boolean;
  attachmentName?: string;
  submittedAt?: string;
  submissionLink?: string;
}

export interface SubmissionItem {
  id: string;
  homeworkId: string;
  homeworkTitle: string;
  className?: string;
  studentName: string;
  studentRoll: string;
  submittedAt: string;
  status: HomeworkStatus;
  fileUrl?: string;
  gradeScore?: string;
  feedback?: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  author: string;
  authorRole: string;
  date: string;
  priority: "NORMAL" | "HIGH" | "URGENT";
  targetRole: "ALL" | "STUDENT" | "TEACHER";
}

export interface StudyTaskItem {
  id: string;
  subject: string;
  topic: string;
  scheduledDate: string;
  durationMinutes: number;
  completed: boolean;
  priority?: "LOW" | "MEDIUM" | "HIGH";
}

export interface LearningToolItem {
  id: string;
  title: string;
  description: string;
  category: "Languages" | "Mathematics" | "Discovery" | "Opportunities";
  href: string;
  iconName: string;
  badge?: string;
}

export interface DashboardStat {
  label: string;
  value: string | number;
  subtext?: string;
  iconName: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  accentColor?: "terracotta" | "navy" | "pink" | "blue" | "success";
}

export interface EnrolledClassItem {
  id: string;
  subject: string;
  code: string;
  grade: string;
  section: string;
  teacherName: string;
  teacherEmail: string;
  scheduleDays: string;
  timeSlot: string;
  room: string;
  syllabusProgress: number;
  nextTopic: string;
  resourcesCount: number;
  color: string;
}

export interface LearningModuleItem {
  id: string;
  hub: "learning" | "languages" | "math";
  title: string;
  subtitle: string;
  category: string;
  level: "Foundation" | "Intermediate" | "Challenge";
  progress: number;
  lessonsCount: number;
  duration: string;
  samplePrompt: string;
  highlights: string[];
}

export interface OpportunityItem {
  id: string;
  title: string;
  category: "Competition" | "Olympiad" | "Workshop" | "Scholarship";
  organizer: string;
  deadline: string;
  eligibility: string;
  mode: "Online" | "Campus" | "Hybrid";
  description: string;
  badge: string;
  status: "OPEN" | "CLOSING_SOON";
  stepsToApply: string[];
}

export interface EducationalContentItem {
  id: string;
  title: string;
  category: "Science Curiosity" | "Study Strategy" | "Wellness" | "General Knowledge" | "Math Concept";
  targetGrade: string;
  summary: string;
  body: string;
  author: string;
  publishedAt: string;
  status: "PUBLISHED" | "DRAFT";
  featured?: boolean;
}

export interface AdminStudentRecord {
  id: string;
  name: string;
  email: string;
  rollNumber: string;
  grade: string;
  section: string;
  guardianName: string;
  attendanceRate: number;
  status: "ACTIVE" | "INACTIVE";
  enrolledAt: string;
}

export interface AdminTeacherRecord {
  id: string;
  name: string;
  email: string;
  employeeId: string;
  department: string;
  designation: string;
  subjects: string[];
  assignedClasses: string[];
  status: "ACTIVE" | "ON_LEAVE";
}

export interface AdminSubjectRecord {
  id: string;
  name: string;
  code: string;
  grade: string;
  department: string;
  leadTeacher: string;
  chaptersCount: number;
  resourcesCount: number;
  status: "ACTIVE" | "ARCHIVED";
}
