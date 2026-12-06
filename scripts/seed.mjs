/**
 * Development Seed Script
 *
 * Populates the SadanLearn MongoDB database with realistic sample data
 * for local development and testing.
 *
 * Usage:
 *   npm run db:seed
 */

import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";
import dns from "dns";
import { ensureIndexes } from "./ensure-indexes.mjs";

const COLLECTIONS = {
  USERS: "users",
  STUDENTS: "students",
  TEACHERS: "teachers",
  CLASSES: "classes",
  SUBJECTS: "subjects",
  ENROLLMENTS: "enrollments",
  TEACHER_ASSIGNMENTS: "teacherAssignments",
  HOMEWORK: "homework",
  ANNOUNCEMENTS: "announcements",
};

async function hashPassword(password) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

async function main() {
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017";
  const dbName = process.env.MONGODB_DB_NAME || "sadanlearn";

  if (uri.startsWith("mongodb+srv://")) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  }

  console.log(`Seeding SadanLearn database: "${dbName}"...`);

  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db(dbName);

    // 1. Ensure indexes first
    await ensureIndexes(db);
    console.log("Indexes verified.");

    const now = new Date();
    const defaultPasswordHash = await hashPassword("Password@123");

    // 2. Seed Users (Admin, Teacher, Student)
    const usersCol = db.collection(COLLECTIONS.USERS);

    const adminEmail = "admin@sanjoesadan.edu.in";
    let adminUser = await usersCol.findOne({ email: adminEmail });
    if (!adminUser) {
      const res = await usersCol.insertOne({
        name: "Principal Sr. Grace",
        email: adminEmail,
        passwordHash: defaultPasswordHash,
        role: "ADMIN",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      });
      adminUser = { _id: res.insertedId };
      console.log("Seeded admin user:", adminEmail);
    }

    const teacherEmail = "priya.nair@sanjoesadan.edu.in";
    let teacherUser = await usersCol.findOne({ email: teacherEmail });
    if (!teacherUser) {
      const res = await usersCol.insertOne({
        name: "Mrs. Priya Nair",
        email: teacherEmail,
        passwordHash: defaultPasswordHash,
        role: "TEACHER",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      });
      teacherUser = { _id: res.insertedId };
      console.log("Seeded teacher user:", teacherEmail);
    }

    const studentEmail = "arav.sharma@sanjoesadan.edu.in";
    let studentUser = await usersCol.findOne({ email: studentEmail });
    if (!studentUser) {
      const res = await usersCol.insertOne({
        name: "Aarav Sharma",
        email: studentEmail,
        passwordHash: defaultPasswordHash,
        role: "STUDENT",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      });
      studentUser = { _id: res.insertedId };
      console.log("Seeded student user:", studentEmail);
    }

    // 3. Seed Teacher Profile
    const teachersCol = db.collection(COLLECTIONS.TEACHERS);
    await teachersCol.updateOne(
      { userId: teacherUser._id },
      {
        $setOnInsert: {
          userId: teacherUser._id,
          employeeId: "EMP-101",
          designation: "Senior Mathematics Teacher",
          department: "Mathematics",
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true }
    );

    // 4. Seed Student Profile
    const studentsCol = db.collection(COLLECTIONS.STUDENTS);
    await studentsCol.updateOne(
      { userId: studentUser._id },
      {
        $setOnInsert: {
          userId: studentUser._id,
          rollNumber: "8A-01",
          grade: 8,
          section: "A",
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true }
    );

    // 5. Seed Class (Grade 8 Section A)
    const classesCol = db.collection(COLLECTIONS.CLASSES);
    let classDoc = await classesCol.findOne({ grade: 8, section: "A" });
    if (!classDoc) {
      const res = await classesCol.insertOne({
        grade: 8,
        section: "A",
        name: "Class 8A",
        classTeacherId: teacherUser._id,
        academicYear: "2026-2027",
        studentCount: 1,
        createdAt: now,
        updatedAt: now,
      });
      classDoc = { _id: res.insertedId };
      console.log("Seeded class: Class 8A");
    }

    // 6. Seed Subjects
    const subjectsCol = db.collection(COLLECTIONS.SUBJECTS);
    const subjectSeeds = [
      { name: "Mathematics", code: "MATH-8", grade: 8, color: "#12324D" },
      { name: "Science", code: "SCI-8", grade: 8, color: "#2C5D7D" },
      { name: "English", code: "ENG-8", grade: 8, color: "#C75A4B" },
    ];

    let mathSubjectId = null;
    for (const sub of subjectSeeds) {
      const existing = await subjectsCol.findOne({ code: sub.code });
      if (!existing) {
        const res = await subjectsCol.insertOne({
          ...sub,
          createdAt: now,
          updatedAt: now,
        });
        if (sub.code === "MATH-8") mathSubjectId = res.insertedId;
        console.log("Seeded subject:", sub.name);
      } else if (sub.code === "MATH-8") {
        mathSubjectId = existing._id;
      }
    }

    // 7. Seed Enrollment & Teacher Assignment
    if (classDoc && mathSubjectId) {
      const enrollmentsCol = db.collection(COLLECTIONS.ENROLLMENTS);
      await enrollmentsCol.updateOne(
        { studentId: studentUser._id, classId: classDoc._id },
        {
          $setOnInsert: {
            studentId: studentUser._id,
            classId: classDoc._id,
            academicYear: "2026-2027",
            enrolledAt: now,
            isActive: true,
            createdAt: now,
            updatedAt: now,
          },
        },
        { upsert: true }
      );

      const assignmentsCol = db.collection(COLLECTIONS.TEACHER_ASSIGNMENTS);
      await assignmentsCol.updateOne(
        {
          teacherId: teacherUser._id,
          classId: classDoc._id,
          subjectId: mathSubjectId,
        },
        {
          $setOnInsert: {
            teacherId: teacherUser._id,
            classId: classDoc._id,
            subjectId: mathSubjectId,
            academicYear: "2026-2027",
            isActive: true,
            createdAt: now,
            updatedAt: now,
          },
        },
        { upsert: true }
      );

      // 8. Seed Sample Homework
      const homeworkCol = db.collection(COLLECTIONS.HOMEWORK);
      const existingHw = await homeworkCol.findOne({
        classId: classDoc._id,
        title: "Linear Equations Practice Worksheet",
      });
      if (!existingHw) {
        await homeworkCol.insertOne({
          title: "Linear Equations Practice Worksheet",
          instructions:
            "Solve questions 1 to 15 from Chapter 2 in your notebook and upload a clear PDF/photo.",
          teacherId: teacherUser._id,
          classId: classDoc._id,
          subjectId: mathSubjectId,
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          status: "ACTIVE",
          createdAt: now,
          updatedAt: now,
        });
        console.log("Seeded sample homework.");
      }

      // 9. Seed Sample Announcement
      const announcementsCol = db.collection(COLLECTIONS.ANNOUNCEMENTS);
      const existingAnn = await announcementsCol.findOne({
        title: "Welcome to SadanLearn Academic Portal",
      });
      if (!existingAnn) {
        await announcementsCol.insertOne({
          title: "Welcome to SadanLearn Academic Portal",
          content:
            "Students can now access chapter notes, submit homework, and view class schedules online.",
          authorId: adminUser._id,
          authorRole: "ADMIN",
          priority: "NORMAL",
          targetType: "ALL",
          createdAt: now,
          updatedAt: now,
        });
        console.log("Seeded sample announcement.");
      }
    }

    console.log("Database seeding complete!");
  } catch (error) {
    console.error("Failed to seed database:", error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

main();
