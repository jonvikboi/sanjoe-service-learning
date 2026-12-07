import {
  AdminStudentRecord,
  AdminSubjectRecord,
  AdminTeacherRecord,
  AnnouncementItem,
  ClassItem,
  EducationalContentItem,
  EnrolledClassItem,
  HomeworkItem,
  LearningModuleItem,
  NoteItem,
  OpportunityItem,
  StudyTaskItem,
  SubmissionItem,
} from "@/types";
import {
  ADMIN_CLASSES,
  ADMIN_STUDENTS,
  ADMIN_SUBJECTS,
  ADMIN_TEACHERS,
  ALL_NOTES,
  ALL_STUDENT_HOMEWORK,
  ALL_SUBMISSIONS,
  DEFAULT_TEACHER_HOMEWORK,
  EDUCATIONAL_CONTENT_ITEMS,
  INITIAL_STUDY_TASKS,
  LEARNING_MODULES,
  STUDENT_ENROLLED_CLASSES,
  STUDENT_OPPORTUNITIES,
  TEACHER_ANNOUNCEMENTS,
} from "@/lib/mock-data/lms-extended";

/**
 * SadanLearn LMS Data Service Layer
 *
 * Currently backed by structured mock data (`src/lib/mock-data/`).
 * Member 4 (Backend Engineer) can replace individual repository functions
 * with MongoDB queries without changing UI components or Server Action contracts.
 */

// In-memory runtime store for the prototype session
const lmsStore = {
  studentHomework: [...ALL_STUDENT_HOMEWORK],
  studyTasks: [...INITIAL_STUDY_TASKS],
  notes: [...ALL_NOTES],
  teacherHomework: [...DEFAULT_TEACHER_HOMEWORK],
  submissions: [...ALL_SUBMISSIONS],
  announcements: [...TEACHER_ANNOUNCEMENTS],
  content: [...EDUCATIONAL_CONTENT_ITEMS],
  students: [...ADMIN_STUDENTS],
  teachers: [...ADMIN_TEACHERS],
  classes: [...ADMIN_CLASSES],
  subjects: [...ADMIN_SUBJECTS],
};

// ============================================================================
// STUDENT READS & MUTATIONS
// ============================================================================

export async function getStudentClasses(): Promise<EnrolledClassItem[]> {
  return [...STUDENT_ENROLLED_CLASSES];
}

export async function getStudentNotes(): Promise<NoteItem[]> {
  return [...lmsStore.notes];
}

export async function getStudentHomework(): Promise<HomeworkItem[]> {
  return [...lmsStore.studentHomework];
}

export async function submitStudentHomework(input: {
  homeworkId: string;
  submissionLink: string;
  attachmentName?: string;
}): Promise<HomeworkItem | null> {
  const index = lmsStore.studentHomework.findIndex((item) => item.id === input.homeworkId);
  if (index === -1) return null;

  const updated: HomeworkItem = {
    ...lmsStore.studentHomework[index],
    status: "SUBMITTED",
    submittedAt: "Just now",
    submissionLink: input.submissionLink,
    attachmentName: input.attachmentName || input.submissionLink,
  };
  lmsStore.studentHomework[index] = updated;
  return updated;
}

export async function getStudyTasks(): Promise<StudyTaskItem[]> {
  return [...lmsStore.studyTasks];
}

export async function createStudyTask(input: {
  subject: string;
  topic: string;
  scheduledDate: string;
  durationMinutes: number;
  priority: "LOW" | "MEDIUM" | "HIGH";
}): Promise<StudyTaskItem> {
  const created: StudyTaskItem = {
    id: `task-${Date.now()}`,
    subject: input.subject,
    topic: input.topic,
    scheduledDate: input.scheduledDate,
    durationMinutes: input.durationMinutes,
    priority: input.priority,
    completed: false,
  };
  lmsStore.studyTasks = [created, ...lmsStore.studyTasks];
  return created;
}

export async function toggleStudyTask(taskId: string): Promise<StudyTaskItem | null> {
  const index = lmsStore.studyTasks.findIndex((t) => t.id === taskId);
  if (index === -1) return null;
  const updated: StudyTaskItem = {
    ...lmsStore.studyTasks[index],
    completed: !lmsStore.studyTasks[index].completed,
  };
  lmsStore.studyTasks[index] = updated;
  return updated;
}

export async function deleteStudyTask(taskId: string): Promise<boolean> {
  const before = lmsStore.studyTasks.length;
  lmsStore.studyTasks = lmsStore.studyTasks.filter((t) => t.id !== taskId);
  return lmsStore.studyTasks.length < before;
}

export async function getLearningModules(
  hub: "learning" | "languages" | "math"
): Promise<LearningModuleItem[]> {
  return LEARNING_MODULES.filter((m) => m.hub === hub);
}

export async function getOpportunities(): Promise<OpportunityItem[]> {
  return [...STUDENT_OPPORTUNITIES];
}

// ============================================================================
// TEACHER READS & MUTATIONS
// ============================================================================

export async function getTeacherHomework(): Promise<HomeworkItem[]> {
  return [...lmsStore.teacherHomework];
}

export async function upsertTeacherHomework(input: {
  id?: string;
  title: string;
  description: string;
  subject: string;
  className: string;
  dueDate: string;
  attachment?: string;
}): Promise<HomeworkItem> {
  if (input.id) {
    const idx = lmsStore.teacherHomework.findIndex((h) => h.id === input.id);
    if (idx !== -1) {
      const updated: HomeworkItem = {
        ...lmsStore.teacherHomework[idx],
        title: input.title,
        instructions: input.description,
        subject: input.subject,
        grade: input.className,
        dueDate: input.dueDate,
        hasAttachment: Boolean(input.attachment),
        attachmentName: input.attachment || undefined,
      };
      lmsStore.teacherHomework[idx] = updated;
      return updated;
    }
  }

  const created: HomeworkItem = {
    id: `thw-${Date.now()}`,
    title: input.title,
    instructions: input.description,
    subject: input.subject,
    grade: input.className,
    dueDate: input.dueDate,
    teacherName: "Mrs. Reena Thomas",
    submissionCount: 0,
    totalStudents: 36,
    hasAttachment: Boolean(input.attachment),
    attachmentName: input.attachment || undefined,
  };
  lmsStore.teacherHomework = [created, ...lmsStore.teacherHomework];
  return created;
}

export async function deleteTeacherHomework(id: string): Promise<boolean> {
  const before = lmsStore.teacherHomework.length;
  lmsStore.teacherHomework = lmsStore.teacherHomework.filter((h) => h.id !== id);
  return lmsStore.teacherHomework.length < before;
}

export async function getTeacherSubmissions(): Promise<SubmissionItem[]> {
  return [...lmsStore.submissions];
}

export async function gradeTeacherSubmission(input: {
  submissionId: string;
  gradeScore: string;
  feedback: string;
  status: "SUBMITTED" | "LATE" | "REVIEWED";
}): Promise<SubmissionItem | null> {
  const idx = lmsStore.submissions.findIndex((s) => s.id === input.submissionId);
  if (idx === -1) return null;

  const updated: SubmissionItem = {
    ...lmsStore.submissions[idx],
    gradeScore: input.gradeScore,
    feedback: input.feedback,
    status: input.status,
  };
  lmsStore.submissions[idx] = updated;
  return updated;
}

export async function getTeacherNotes(): Promise<NoteItem[]> {
  return [...lmsStore.notes];
}

export async function createTeacherNote(input: {
  title: string;
  subject: string;
  chapter: string;
  grade: string;
  fileSize: string;
  fileType: "pdf" | "doc" | "sheet";
  summary: string;
}): Promise<NoteItem> {
  const created: NoteItem = {
    id: `note-${Date.now()}`,
    title: input.title,
    subject: input.subject,
    chapter: input.chapter,
    grade: input.grade,
    teacherName: "Mrs. Reena Thomas",
    fileSize: input.fileSize,
    fileType: input.fileType,
    summary: input.summary,
    uploadedAt: "Just now",
    downloadsCount: 0,
  };
  lmsStore.notes = [created, ...lmsStore.notes];
  return created;
}

export async function deleteTeacherNote(id: string): Promise<boolean> {
  const before = lmsStore.notes.length;
  lmsStore.notes = lmsStore.notes.filter((n) => n.id !== id);
  return lmsStore.notes.length < before;
}

export async function getTeacherAnnouncements(): Promise<AnnouncementItem[]> {
  return [...lmsStore.announcements];
}

export async function createTeacherAnnouncement(input: {
  title: string;
  content: string;
  priority: "NORMAL" | "HIGH" | "URGENT";
  targetRole: "ALL" | "STUDENT" | "TEACHER";
}): Promise<AnnouncementItem> {
  const created: AnnouncementItem = {
    id: `ann-${Date.now()}`,
    title: input.title,
    content: input.content,
    priority: input.priority,
    targetRole: input.targetRole,
    author: "Mrs. Reena Thomas",
    authorRole: "Senior Mathematics Faculty",
    date: "Just now",
  };
  lmsStore.announcements = [created, ...lmsStore.announcements];
  return created;
}

export async function deleteTeacherAnnouncement(id: string): Promise<boolean> {
  const before = lmsStore.announcements.length;
  lmsStore.announcements = lmsStore.announcements.filter((a) => a.id !== id);
  return lmsStore.announcements.length < before;
}

export async function getEducationalContent(): Promise<EducationalContentItem[]> {
  return [...lmsStore.content];
}

export async function upsertEducationalContent(input: {
  id?: string;
  title: string;
  category: EducationalContentItem["category"];
  targetGrade: string;
  summary: string;
  body: string;
  status: "PUBLISHED" | "DRAFT";
}): Promise<EducationalContentItem> {
  if (input.id) {
    const idx = lmsStore.content.findIndex((c) => c.id === input.id);
    if (idx !== -1) {
      const updated: EducationalContentItem = {
        ...lmsStore.content[idx],
        title: input.title,
        category: input.category,
        targetGrade: input.targetGrade,
        summary: input.summary,
        body: input.body,
        status: input.status,
      };
      lmsStore.content[idx] = updated;
      return updated;
    }
  }

  const created: EducationalContentItem = {
    id: `cnt-${Date.now()}`,
    title: input.title,
    category: input.category,
    targetGrade: input.targetGrade,
    summary: input.summary,
    body: input.body,
    status: input.status,
    author: "Mrs. Reena Thomas",
    publishedAt: input.status === "PUBLISHED" ? "Just now" : "Draft",
  };
  lmsStore.content = [created, ...lmsStore.content];
  return created;
}

export async function deleteEducationalContent(id: string): Promise<boolean> {
  const before = lmsStore.content.length;
  lmsStore.content = lmsStore.content.filter((c) => c.id !== id);
  return lmsStore.content.length < before;
}

// ============================================================================
// ADMIN READS & MUTATIONS
// ============================================================================

export async function getAdminStudents(): Promise<AdminStudentRecord[]> {
  return [...lmsStore.students];
}

export async function upsertAdminStudent(input: {
  id?: string;
  name: string;
  email: string;
  rollNumber: string;
  grade: string;
  section: string;
  guardianName: string;
  status: "ACTIVE" | "INACTIVE";
}): Promise<AdminStudentRecord> {
  if (input.id) {
    const idx = lmsStore.students.findIndex((s) => s.id === input.id);
    if (idx !== -1) {
      const updated: AdminStudentRecord = {
        ...lmsStore.students[idx],
        ...input,
        id: input.id,
      };
      lmsStore.students[idx] = updated;
      return updated;
    }
  }

  const created: AdminStudentRecord = {
    id: `stu-${Date.now()}`,
    name: input.name,
    email: input.email,
    rollNumber: input.rollNumber,
    grade: input.grade,
    section: input.section,
    guardianName: input.guardianName,
    status: input.status,
    attendanceRate: 100,
    enrolledAt: "Dec 2026",
  };
  lmsStore.students = [created, ...lmsStore.students];
  return created;
}

export async function deleteAdminStudent(id: string): Promise<boolean> {
  const before = lmsStore.students.length;
  lmsStore.students = lmsStore.students.filter((s) => s.id !== id);
  return lmsStore.students.length < before;
}

export async function getAdminTeachers(): Promise<AdminTeacherRecord[]> {
  return [...lmsStore.teachers];
}

export async function upsertAdminTeacher(input: {
  id?: string;
  name: string;
  email: string;
  employeeId: string;
  department: string;
  designation: string;
  subjects: string[];
  assignedClasses: string[];
  status: "ACTIVE" | "ON_LEAVE";
}): Promise<AdminTeacherRecord> {
  if (input.id) {
    const idx = lmsStore.teachers.findIndex((t) => t.id === input.id);
    if (idx !== -1) {
      const updated: AdminTeacherRecord = {
        ...lmsStore.teachers[idx],
        ...input,
        id: input.id,
      };
      lmsStore.teachers[idx] = updated;
      return updated;
    }
  }

  const created: AdminTeacherRecord = {
    id: `tch-${Date.now()}`,
    name: input.name,
    email: input.email,
    employeeId: input.employeeId,
    department: input.department,
    designation: input.designation,
    subjects: input.subjects,
    assignedClasses: input.assignedClasses,
    status: input.status,
  };
  lmsStore.teachers = [created, ...lmsStore.teachers];
  return created;
}

export async function deleteAdminTeacher(id: string): Promise<boolean> {
  const before = lmsStore.teachers.length;
  lmsStore.teachers = lmsStore.teachers.filter((t) => t.id !== id);
  return lmsStore.teachers.length < before;
}

export async function getAdminClasses(): Promise<ClassItem[]> {
  return [...lmsStore.classes];
}

export async function upsertAdminClass(input: {
  id?: string;
  grade: string;
  section: string;
  name: string;
  studentCount: number;
  classTeacher: string;
  academicYear: string;
}): Promise<ClassItem> {
  if (input.id) {
    const idx = lmsStore.classes.findIndex((c) => c.id === input.id);
    if (idx !== -1) {
      const updated: ClassItem = {
        ...lmsStore.classes[idx],
        ...input,
        id: input.id,
      };
      lmsStore.classes[idx] = updated;
      return updated;
    }
  }

  const created: ClassItem = {
    id: `cls-${Date.now()}`,
    grade: input.grade,
    section: input.section,
    name: input.name,
    studentCount: input.studentCount,
    classTeacher: input.classTeacher,
    academicYear: input.academicYear,
  };
  lmsStore.classes = [created, ...lmsStore.classes];
  return created;
}

export async function deleteAdminClass(id: string): Promise<boolean> {
  const before = lmsStore.classes.length;
  lmsStore.classes = lmsStore.classes.filter((c) => c.id !== id);
  return lmsStore.classes.length < before;
}

export async function getAdminSubjects(): Promise<AdminSubjectRecord[]> {
  return [...lmsStore.subjects];
}

export async function upsertAdminSubject(input: {
  id?: string;
  name: string;
  code: string;
  grade: string;
  department: string;
  leadTeacher: string;
  chaptersCount: number;
  status: "ACTIVE" | "ARCHIVED";
}): Promise<AdminSubjectRecord> {
  if (input.id) {
    const idx = lmsStore.subjects.findIndex((s) => s.id === input.id);
    if (idx !== -1) {
      const updated: AdminSubjectRecord = {
        ...lmsStore.subjects[idx],
        ...input,
        id: input.id,
      };
      lmsStore.subjects[idx] = updated;
      return updated;
    }
  }

  const created: AdminSubjectRecord = {
    id: `asub-${Date.now()}`,
    name: input.name,
    code: input.code,
    grade: input.grade,
    department: input.department,
    leadTeacher: input.leadTeacher,
    chaptersCount: input.chaptersCount,
    resourcesCount: 0,
    status: input.status,
  };
  lmsStore.subjects = [created, ...lmsStore.subjects];
  return created;
}

export async function deleteAdminSubject(id: string): Promise<boolean> {
  const before = lmsStore.subjects.length;
  lmsStore.subjects = lmsStore.subjects.filter((s) => s.id !== id);
  return lmsStore.subjects.length < before;
}
