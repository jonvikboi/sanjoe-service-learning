/**
 * Database Index Setup Script
 *
 * Ensures all required MongoDB indexes are created on the target database.
 * Does NOT use Prisma migrations — uses the MongoDB Node.js Driver directly.
 *
 * Usage:
 *   npm run db:indexes
 */

import { MongoClient } from "mongodb";
import { pathToFileURL } from "url";
import dns from "dns";

const COLLECTIONS = {
  USERS: "users",
  STUDENTS: "students",
  TEACHERS: "teachers",
  CLASSES: "classes",
  SUBJECTS: "subjects",
  ENROLLMENTS: "enrollments",
  TEACHER_ASSIGNMENTS: "teacherAssignments",
  NOTES: "notes",
  HOMEWORK: "homework",
  SUBMISSIONS: "submissions",
  ANNOUNCEMENTS: "announcements",
  STUDY_PLANS: "studyPlans",
  STUDY_TASKS: "studyTasks",
  EDUCATIONAL_CONTENT: "educationalContent",
  QUIZZES: "quizzes",
  QUIZ_ATTEMPTS: "quizAttempts",
  AI_REQUESTS: "aiRequests",
};

export async function ensureIndexes(db) {
  await db.collection(COLLECTIONS.USERS).createIndexes([
    { key: { email: 1 }, unique: true, name: "idx_users_email_unique" },
    { key: { role: 1 }, name: "idx_users_role" },
  ]);

  await db.collection(COLLECTIONS.STUDENTS).createIndexes([
    { key: { userId: 1 }, unique: true, name: "idx_students_user_id" },
    { key: { rollNumber: 1 }, name: "idx_students_roll_number" },
  ]);

  await db.collection(COLLECTIONS.TEACHERS).createIndexes([
    { key: { userId: 1 }, unique: true, name: "idx_teachers_user_id" },
  ]);

  await db.collection(COLLECTIONS.CLASSES).createIndexes([
    { key: { grade: 1, section: 1 }, unique: true, name: "idx_classes_grade_section_unique" },
  ]);

  await db.collection(COLLECTIONS.SUBJECTS).createIndexes([
    { key: { code: 1 }, unique: true, name: "idx_subjects_code_unique" },
    { key: { grade: 1 }, name: "idx_subjects_grade" },
  ]);

  await db.collection(COLLECTIONS.ENROLLMENTS).createIndexes([
    { key: { studentId: 1, classId: 1 }, unique: true, name: "idx_enrollments_student_class_unique" },
    { key: { studentId: 1 }, name: "idx_enrollments_student" },
    { key: { classId: 1 }, name: "idx_enrollments_class" },
  ]);

  await db.collection(COLLECTIONS.TEACHER_ASSIGNMENTS).createIndexes([
    { key: { teacherId: 1, classId: 1, subjectId: 1 }, unique: true, name: "idx_teacher_assignments_unique" },
    { key: { teacherId: 1 }, name: "idx_teacher_assignments_teacher" },
  ]);

  await db.collection(COLLECTIONS.NOTES).createIndexes([
    { key: { classId: 1, subjectId: 1 }, name: "idx_notes_class_subject" },
    { key: { teacherId: 1 }, name: "idx_notes_teacher" },
  ]);

  await db.collection(COLLECTIONS.HOMEWORK).createIndexes([
    { key: { classId: 1, dueDate: 1 }, name: "idx_homework_class_due" },
    { key: { teacherId: 1 }, name: "idx_homework_teacher" },
    { key: { subjectId: 1 }, name: "idx_homework_subject" },
  ]);

  await db.collection(COLLECTIONS.SUBMISSIONS).createIndexes([
    { key: { homeworkId: 1, studentId: 1 }, unique: true, name: "idx_submissions_homework_student_unique" },
    { key: { studentId: 1 }, name: "idx_submissions_student" },
  ]);

  await db.collection(COLLECTIONS.ANNOUNCEMENTS).createIndexes([
    { key: { targetType: 1, targetId: 1 }, name: "idx_announcements_target" },
    { key: { authorId: 1 }, name: "idx_announcements_author" },
  ]);

  await db.collection(COLLECTIONS.STUDY_PLANS).createIndexes([
    { key: { studentId: 1 }, name: "idx_study_plans_student" },
  ]);

  await db.collection(COLLECTIONS.STUDY_TASKS).createIndexes([
    { key: { planId: 1 }, name: "idx_study_tasks_plan" },
    { key: { studentId: 1, scheduledDate: 1 }, name: "idx_study_tasks_student_date" },
  ]);

  await db.collection(COLLECTIONS.EDUCATIONAL_CONTENT).createIndexes([
    { key: { subjectId: 1, grade: 1 }, name: "idx_educational_content_subject_grade" },
    { key: { isPublished: 1 }, name: "idx_educational_content_published" },
  ]);

  await db.collection(COLLECTIONS.QUIZZES).createIndexes([
    { key: { subjectId: 1 }, name: "idx_quizzes_subject" },
    { key: { teacherId: 1 }, name: "idx_quizzes_teacher" },
  ]);

  await db.collection(COLLECTIONS.QUIZ_ATTEMPTS).createIndexes([
    { key: { quizId: 1, studentId: 1 }, name: "idx_quiz_attempts_quiz_student" },
  ]);

  await db.collection(COLLECTIONS.AI_REQUESTS).createIndexes([
    { key: { userId: 1 }, name: "idx_ai_requests_user" },
  ]);
}

async function main() {
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017";
  const dbName = process.env.MONGODB_DB_NAME || "sadanlearn";

  if (uri.startsWith("mongodb+srv://")) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  }

  console.log(`Connecting to MongoDB database: "${dbName}"...`);

  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db(dbName);

    console.log("Applying indexes...");
    await ensureIndexes(db);
    console.log("All indexes created/verified successfully.");
  } catch (error) {
    console.error("Failed to ensure indexes:", error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

// Run when executed directly
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
