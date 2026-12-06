import { Db } from "mongodb";
import { COLLECTIONS } from "./collections";

/**
 * Ensures required database indexes exist on critical collections.
 * Can be run during server startup, deployment, or seeding.
 *
 * Index strategy follows 04_Backend_MongoDB.md:
 * - Query-driven compound indexes only
 * - Unique constraints on identity and enrollment relationships
 * - No unnecessary indexes
 */
export async function ensureIndexes(db: Db): Promise<void> {
  // 1. Users — unique email for login, role for filtered queries
  await db.collection(COLLECTIONS.USERS).createIndexes([
    { key: { email: 1 }, unique: true, name: "idx_users_email_unique" },
    { key: { role: 1 }, name: "idx_users_role" },
  ]);

  // 2. Students & Teachers — unique userId linking to users collection
  await db.collection(COLLECTIONS.STUDENTS).createIndexes([
    { key: { userId: 1 }, unique: true, name: "idx_students_user_id" },
    { key: { rollNumber: 1 }, name: "idx_students_roll_number" },
  ]);

  await db.collection(COLLECTIONS.TEACHERS).createIndexes([
    { key: { userId: 1 }, unique: true, name: "idx_teachers_user_id" },
  ]);

  // 3. Classes & Subjects
  await db.collection(COLLECTIONS.CLASSES).createIndexes([
    { key: { grade: 1, section: 1 }, unique: true, name: "idx_classes_grade_section_unique" },
  ]);

  await db.collection(COLLECTIONS.SUBJECTS).createIndexes([
    { key: { code: 1 }, unique: true, name: "idx_subjects_code_unique" },
    { key: { grade: 1 }, name: "idx_subjects_grade" },
  ]);

  // 4. Enrollments — compound unique: a student can enroll in a class only once
  //    Spec: enrollments.studentId + enrollments.classId
  await db.collection(COLLECTIONS.ENROLLMENTS).createIndexes([
    { key: { studentId: 1, classId: 1 }, unique: true, name: "idx_enrollments_student_class_unique" },
    { key: { studentId: 1 }, name: "idx_enrollments_student" },
    { key: { classId: 1 }, name: "idx_enrollments_class" },
  ]);

  // 5. Teacher Assignments — compound unique: one teacher per class+subject
  await db.collection(COLLECTIONS.TEACHER_ASSIGNMENTS).createIndexes([
    { key: { teacherId: 1, classId: 1, subjectId: 1 }, unique: true, name: "idx_teacher_assignments_unique" },
    { key: { teacherId: 1 }, name: "idx_teacher_assignments_teacher" },
  ]);

  // 6. Notes — compound: classId + subjectId (spec requirement)
  await db.collection(COLLECTIONS.NOTES).createIndexes([
    { key: { classId: 1, subjectId: 1 }, name: "idx_notes_class_subject" },
    { key: { teacherId: 1 }, name: "idx_notes_teacher" },
  ]);

  // 7. Homework — compound: classId + dueDate (spec requirement)
  await db.collection(COLLECTIONS.HOMEWORK).createIndexes([
    { key: { classId: 1, dueDate: 1 }, name: "idx_homework_class_due" },
    { key: { teacherId: 1 }, name: "idx_homework_teacher" },
    { key: { subjectId: 1 }, name: "idx_homework_subject" },
  ]);

  // 8. Submissions — compound unique: one submission per student per homework
  //    Spec: submissions.homeworkId + submissions.studentId
  await db.collection(COLLECTIONS.SUBMISSIONS).createIndexes([
    { key: { homeworkId: 1, studentId: 1 }, unique: true, name: "idx_submissions_homework_student_unique" },
    { key: { studentId: 1 }, name: "idx_submissions_student" },
  ]);

  // 9. Announcements — targetType for filtered announcement queries
  await db.collection(COLLECTIONS.ANNOUNCEMENTS).createIndexes([
    { key: { targetType: 1, targetId: 1 }, name: "idx_announcements_target" },
    { key: { authorId: 1 }, name: "idx_announcements_author" },
  ]);

  // 10. Study Plans & Tasks
  await db.collection(COLLECTIONS.STUDY_PLANS).createIndexes([
    { key: { studentId: 1 }, name: "idx_study_plans_student" },
  ]);

  await db.collection(COLLECTIONS.STUDY_TASKS).createIndexes([
    { key: { planId: 1 }, name: "idx_study_tasks_plan" },
    { key: { studentId: 1, scheduledDate: 1 }, name: "idx_study_tasks_student_date" },
  ]);

  // 11. Educational Content
  await db.collection(COLLECTIONS.EDUCATIONAL_CONTENT).createIndexes([
    { key: { subjectId: 1, grade: 1 }, name: "idx_educational_content_subject_grade" },
    { key: { isPublished: 1 }, name: "idx_educational_content_published" },
  ]);

  // 12. Quizzes & Attempts
  await db.collection(COLLECTIONS.QUIZZES).createIndexes([
    { key: { subjectId: 1 }, name: "idx_quizzes_subject" },
    { key: { teacherId: 1 }, name: "idx_quizzes_teacher" },
  ]);

  await db.collection(COLLECTIONS.QUIZ_ATTEMPTS).createIndexes([
    { key: { quizId: 1, studentId: 1 }, name: "idx_quiz_attempts_quiz_student" },
  ]);

  // 13. AI Requests
  await db.collection(COLLECTIONS.AI_REQUESTS).createIndexes([
    { key: { userId: 1 }, name: "idx_ai_requests_user" },
  ]);
}
