import { ObjectId } from "mongodb";
import { getCollection } from "@/lib/db/collections";
import {
  createHomework as createHomeworkService,
  getStudentHomework as getStudentHomeworkService,
} from "@/lib/services/homework.service";
import {
  createSubmission as createSubmissionService,
  getTeacherSubmissions as getTeacherSubmissionsService,
} from "@/lib/services/submissions.service";
import type {
  CreateHomeworkInput,
  SubmissionInput,
} from "@/lib/validators/schemas";
import type {
  HomeworkItem,
  SubmissionItem,
  HomeworkStatus,
} from "@/types";
import type {
  ActionResult,
  SubjectDocument,
  ClassDocument,
  UserDocument,
  StudentDocument,
  HomeworkDocument,
} from "@/types/database";

/* -------------------------------------------------------------------------- */
/*                  Member 3 Frontend Integration Contract                     */
/*  Provides stable, strictly typed functions for the LMS Frontend (Member 3)  */
/*  to consume without dealing with raw MongoDB ObjectIds or BSON documents.   */
/*                                                                             */
/*  Required Contract Functions (04_Backend_MongoDB.md):                       */
/*    - createHomework(input)                                                  */
/*    - getStudentHomework(studentId)                                          */
/*    - submitHomework(input)                                                  */
/*    - getTeacherSubmissions(teacherId)                                       */
/* -------------------------------------------------------------------------- */

/**
 * Helper to look up display metadata (subject, class, teacher names) for homework items.
 */
async function resolveHomeworkDisplayMeta(docs: HomeworkDocument[]) {
  const subjectIds = [...new Set(docs.map((d) => d.subjectId.toHexString()))].map(
    (id) => new ObjectId(id)
  );
  const classIds = [...new Set(docs.map((d) => d.classId.toHexString()))].map(
    (id) => new ObjectId(id)
  );
  const teacherIds = [...new Set(docs.map((d) => d.teacherId.toHexString()))].map(
    (id) => new ObjectId(id)
  );

  const [subjectsCol, classesCol, usersCol] = await Promise.all([
    getCollection<SubjectDocument>("subjects"),
    getCollection<ClassDocument>("classes"),
    getCollection<UserDocument>("users"),
  ]);

  const [subjectDocs, classDocs, teacherDocs] = await Promise.all([
    subjectIds.length > 0
      ? subjectsCol.find({ _id: { $in: subjectIds } }).toArray()
      : [],
    classIds.length > 0
      ? classesCol.find({ _id: { $in: classIds } }).toArray()
      : [],
    teacherIds.length > 0
      ? usersCol.find({ _id: { $in: teacherIds } }).toArray()
      : [],
  ]);

  const subjectMap = new Map(subjectDocs.map((s) => [s._id.toHexString(), s.name]));
  const classMap = new Map(classDocs.map((c) => [c._id.toHexString(), c.name]));
  const teacherMap = new Map(teacherDocs.map((t) => [t._id.toHexString(), t.name]));

  return { subjectMap, classMap, teacherMap };
}

/**
 * Creates a new homework assignment and returns a serialized HomeworkItem.
 */
export async function createHomework(
  input: CreateHomeworkInput
): Promise<ActionResult<HomeworkItem>> {
  const result = await createHomeworkService(input);
  if (!result.success || !result.data) {
    return {
      success: false,
      error: result.error,
      errors: result.errors,
    };
  }

  const hw = result.data;
  const { subjectMap, classMap, teacherMap } = await resolveHomeworkDisplayMeta([hw]);

  const item: HomeworkItem = {
    id: hw._id.toHexString(),
    title: hw.title,
    subject: subjectMap.get(hw.subjectId.toHexString()) ?? "Subject",
    grade: classMap.get(hw.classId.toHexString()) ?? "Class",
    dueDate: hw.dueDate.toISOString(),
    instructions: hw.instructions,
    status: "PENDING",
    teacherName: teacherMap.get(hw.teacherId.toHexString()) ?? "Teacher",
    hasAttachment: Boolean(hw.attachmentFileId),
  };

  return { success: true, data: item };
}

/**
 * Retrieves all active homework for a student as serialized HomeworkItem objects.
 */
export async function getStudentHomework(
  studentId: string
): Promise<ActionResult<HomeworkItem[]>> {
  const result = await getStudentHomeworkService(studentId);
  if (!result.success || !result.data) {
    return {
      success: false,
      error: result.error,
    };
  }

  const docs = result.data;
  if (docs.length === 0) {
    return { success: true, data: [] };
  }

  const { subjectMap, classMap, teacherMap } = await resolveHomeworkDisplayMeta(docs);

  const items: HomeworkItem[] = docs.map((hw) => {
    const status: HomeworkStatus = hw.submission
      ? hw.submission.status
      : "PENDING";

    return {
      id: hw._id.toHexString(),
      title: hw.title,
      subject: subjectMap.get(hw.subjectId.toHexString()) ?? "Subject",
      grade: classMap.get(hw.classId.toHexString()) ?? "Class",
      dueDate: hw.dueDate.toISOString(),
      instructions: hw.instructions,
      status,
      teacherName: teacherMap.get(hw.teacherId.toHexString()) ?? "Teacher",
      hasAttachment: Boolean(hw.attachmentFileId),
    };
  });

  return { success: true, data: items };
}

/**
 * Submits a student's homework and returns a serialized SubmissionItem.
 */
export async function submitHomework(
  input: SubmissionInput
): Promise<ActionResult<SubmissionItem>> {
  const result = await createSubmissionService(input);
  if (!result.success || !result.data) {
    return {
      success: false,
      error: result.error,
      errors: result.errors,
    };
  }

  const sub = result.data;

  // Resolve homework title and student info
  const [homeworkCol, usersCol, studentsCol] = await Promise.all([
    getCollection<HomeworkDocument>("homework"),
    getCollection<UserDocument>("users"),
    getCollection<StudentDocument>("students"),
  ]);

  const [hw, user, student] = await Promise.all([
    homeworkCol.findOne({ _id: sub.homeworkId }),
    usersCol.findOne({ _id: sub.studentId }),
    studentsCol.findOne({ userId: sub.studentId }),
  ]);

  const item: SubmissionItem = {
    id: sub._id.toHexString(),
    homeworkId: sub.homeworkId.toHexString(),
    homeworkTitle: hw?.title ?? "Homework",
    studentName: user?.name ?? "Student",
    studentRoll: student?.rollNumber ?? "",
    submittedAt: sub.submittedAt.toISOString(),
    status: sub.status,
    fileUrl: sub.fileId
      ? `/api/files/submissions/${sub.fileId.toHexString()}`
      : undefined,
    gradeScore: sub.gradeScore,
    feedback: sub.feedback,
  };

  return { success: true, data: item };
}

/**
 * Retrieves all submissions visible to a teacher as serialized SubmissionItem objects.
 */
export async function getTeacherSubmissions(
  teacherId: string,
  homeworkId?: string
): Promise<ActionResult<SubmissionItem[]>> {
  const result = await getTeacherSubmissionsService(teacherId, {
    homeworkId,
  });
  if (!result.success || !result.data) {
    return {
      success: false,
      error: result.error,
    };
  }

  const docs = result.data;
  if (docs.length === 0) {
    return { success: true, data: [] };
  }

  // Batch resolve homework titles, student names, and roll numbers
  const homeworkIds = [...new Set(docs.map((d) => d.homeworkId.toHexString()))].map(
    (id) => new ObjectId(id)
  );
  const studentUserIds = [...new Set(docs.map((d) => d.studentId.toHexString()))].map(
    (id) => new ObjectId(id)
  );

  const [homeworkCol, usersCol, studentsCol] = await Promise.all([
    getCollection<HomeworkDocument>("homework"),
    getCollection<UserDocument>("users"),
    getCollection<StudentDocument>("students"),
  ]);

  const [hwDocs, userDocs, studentDocs] = await Promise.all([
    homeworkCol.find({ _id: { $in: homeworkIds } }).toArray(),
    usersCol.find({ _id: { $in: studentUserIds } }).toArray(),
    studentsCol.find({ userId: { $in: studentUserIds } }).toArray(),
  ]);

  const hwMap = new Map(hwDocs.map((h) => [h._id.toHexString(), h.title]));
  const userMap = new Map(userDocs.map((u) => [u._id.toHexString(), u.name]));
  const rollMap = new Map(
    studentDocs.map((s) => [s.userId.toHexString(), s.rollNumber])
  );

  const items: SubmissionItem[] = docs.map((sub) => ({
    id: sub._id.toHexString(),
    homeworkId: sub.homeworkId.toHexString(),
    homeworkTitle: hwMap.get(sub.homeworkId.toHexString()) ?? "Homework",
    studentName: userMap.get(sub.studentId.toHexString()) ?? "Student",
    studentRoll: rollMap.get(sub.studentId.toHexString()) ?? "",
    submittedAt: sub.submittedAt.toISOString(),
    status: sub.status,
    fileUrl: sub.fileId
      ? `/api/files/submissions/${sub.fileId.toHexString()}`
      : undefined,
    gradeScore: sub.gradeScore,
    feedback: sub.feedback,
  }));

  return { success: true, data: items };
}
