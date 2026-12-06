import { ObjectId } from "mongodb";
import { getCollection } from "@/lib/db/collections";
import { getSession } from "@/lib/auth";
import type { SessionUser } from "@/lib/validators/auth";
import type {
  EnrollmentDocument,
  TeacherAssignmentDocument,
  SubmissionDocument,
  HomeworkDocument,
} from "@/types/database";

/* -------------------------------------------------------------------------- */
/*                   SadanLearn Server-Side Authorization                       */
/*  Enforces resource-level access control beyond basic RBAC role checks.      */
/*  Prevents IDOR vulnerabilities by verifying enrollment, assignment, and     */
/*  resource ownership before allowing access.                                 */
/* -------------------------------------------------------------------------- */

/** Error thrown when a user lacks access to a resource */
export class AuthorizationError extends Error {
  constructor(message: string = "You are not authorized to access this resource") {
    super(message);
    this.name = "AuthorizationError";
  }
}

/* -------------------------------------------------------------------------- */
/*                         Session Helpers                                      */
/* -------------------------------------------------------------------------- */

/**
 * Returns the authenticated session or throws an AuthorizationError.
 * Use this in Server Actions and Route Handlers that require authentication.
 */
export async function requireAuthSession(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    throw new AuthorizationError("Authentication required. Please log in.");
  }
  return session;
}

/* -------------------------------------------------------------------------- */
/*                      Class Access Authorization                             */
/* -------------------------------------------------------------------------- */

/**
 * Verifies that a user has access to a specific class.
 *
 * - STUDENT: Must have an active enrollment in the class.
 * - TEACHER: Must have an active assignment to teach the class.
 * - ADMIN: Always has access.
 *
 * @throws AuthorizationError if the user does not have access.
 */
export async function requireClassAccess(
  userId: string,
  classId: string,
  role: SessionUser["role"]
): Promise<void> {
  if (role === "ADMIN") {
    return; // Admins have unrestricted access
  }

  const userObjectId = new ObjectId(userId);
  const classObjectId = new ObjectId(classId);

  if (role === "STUDENT") {
    // Student must be enrolled in the class
    const enrollments = await getCollection<EnrollmentDocument>("enrollments");
    const enrollment = await enrollments.findOne({
      studentId: userObjectId,
      classId: classObjectId,
      isActive: true,
    });

    if (!enrollment) {
      throw new AuthorizationError(
        "You are not enrolled in this class."
      );
    }
  } else if (role === "TEACHER") {
    // Teacher must be assigned to teach this class
    const assignments = await getCollection<TeacherAssignmentDocument>("teacherAssignments");
    const assignment = await assignments.findOne({
      teacherId: userObjectId,
      classId: classObjectId,
      isActive: true,
    });

    if (!assignment) {
      throw new AuthorizationError(
        "You are not assigned to teach this class."
      );
    }
  }
}

/* -------------------------------------------------------------------------- */
/*                    Teacher Assignment Authorization                          */
/* -------------------------------------------------------------------------- */

/**
 * Verifies that a teacher is assigned to teach a specific class,
 * and optionally a specific subject within that class.
 *
 * @throws AuthorizationError if the teacher is not assigned.
 */
export async function requireTeacherAssignment(
  teacherId: string,
  classId: string,
  subjectId?: string
): Promise<void> {
  const assignments = await getCollection<TeacherAssignmentDocument>("teacherAssignments");

  const query: Record<string, unknown> = {
    teacherId: new ObjectId(teacherId),
    classId: new ObjectId(classId),
    isActive: true,
  };

  if (subjectId) {
    query.subjectId = new ObjectId(subjectId);
  }

  const assignment = await assignments.findOne(query);

  if (!assignment) {
    throw new AuthorizationError(
      subjectId
        ? "You are not assigned to teach this subject in this class."
        : "You are not assigned to teach this class."
    );
  }
}

/* -------------------------------------------------------------------------- */
/*                     Submission Access Authorization                          */
/* -------------------------------------------------------------------------- */

/**
 * Verifies that a user can access a specific submission.
 *
 * - STUDENT: Can only access their own submissions.
 * - TEACHER: Can only access submissions belonging to their assigned classes.
 * - ADMIN: Always has access.
 *
 * @returns The submission document if access is granted.
 * @throws AuthorizationError if the user does not have access.
 */
export async function requireSubmissionAccess(
  userId: string,
  role: SessionUser["role"],
  submissionId: string
): Promise<SubmissionDocument> {
  const submissions = await getCollection<SubmissionDocument>("submissions");
  const submission = await submissions.findOne({
    _id: new ObjectId(submissionId),
  });

  if (!submission) {
    throw new AuthorizationError("Submission not found.");
  }

  if (role === "ADMIN") {
    return submission;
  }

  if (role === "STUDENT") {
    // Students can only access their own submissions
    if (submission.studentId.toHexString() !== userId) {
      throw new AuthorizationError(
        "You can only access your own submissions."
      );
    }
    return submission;
  }

  if (role === "TEACHER") {
    // Teachers can only access submissions for homework in their assigned classes
    const homework = await getCollection<HomeworkDocument>("homework");
    const hw = await homework.findOne({ _id: submission.homeworkId });

    if (!hw) {
      throw new AuthorizationError("Associated homework not found.");
    }

    // Verify the teacher is assigned to the class of this homework
    await requireTeacherAssignment(
      userId,
      hw.classId.toHexString(),
      hw.subjectId.toHexString()
    );

    return submission;
  }

  throw new AuthorizationError("Invalid role for submission access.");
}

/* -------------------------------------------------------------------------- */
/*                       Note Access Authorization                             */
/* -------------------------------------------------------------------------- */

/**
 * Verifies that a teacher owns a specific note (is the note's author).
 *
 * @throws AuthorizationError if the teacher did not create the note.
 */
export async function requireNoteOwnership(
  teacherId: string,
  noteTeacherId: ObjectId
): Promise<void> {
  if (noteTeacherId.toHexString() !== teacherId) {
    throw new AuthorizationError(
      "You can only modify notes that you created."
    );
  }
}

/* -------------------------------------------------------------------------- */
/*                     Homework Ownership Authorization                        */
/* -------------------------------------------------------------------------- */

/**
 * Verifies that a teacher owns a specific homework assignment.
 *
 * @throws AuthorizationError if the teacher did not create the homework.
 */
export async function requireHomeworkOwnership(
  teacherId: string,
  homeworkTeacherId: ObjectId
): Promise<void> {
  if (homeworkTeacherId.toHexString() !== teacherId) {
    throw new AuthorizationError(
      "You can only modify homework that you created."
    );
  }
}

/* -------------------------------------------------------------------------- */
/*                    Student Enrollment Lookup                                 */
/* -------------------------------------------------------------------------- */

/**
 * Returns all classIds a student is actively enrolled in.
 * Used by getStudentHomework() to query relevant homework assignments.
 */
export async function getStudentClassIds(studentId: string): Promise<ObjectId[]> {
  const enrollments = await getCollection<EnrollmentDocument>("enrollments");
  const docs = await enrollments
    .find({
      studentId: new ObjectId(studentId),
      isActive: true,
    })
    .project<{ classId: ObjectId }>({ classId: 1 })
    .toArray();

  return docs.map((d) => d.classId);
}

/**
 * Returns all classIds a teacher is actively assigned to.
 */
export async function getTeacherClassIds(teacherId: string): Promise<ObjectId[]> {
  const assignments = await getCollection<TeacherAssignmentDocument>("teacherAssignments");
  const docs = await assignments
    .find({
      teacherId: new ObjectId(teacherId),
      isActive: true,
    })
    .project<{ classId: ObjectId }>({ classId: 1 })
    .toArray();

  return docs.map((d) => d.classId);
}
