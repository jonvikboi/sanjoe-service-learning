import { ObjectId } from "mongodb";
import { getCollection } from "@/lib/db/collections";
import {
  requireAuthSession,
  requireClassAccess,
  getStudentClassIds,
} from "@/lib/permissions/authorization";
import {
  announcementSchema,
  validateInput,
  type AnnouncementInput,
} from "@/lib/validators/schemas";
import type {
  AnnouncementDocument,
  ActionResult,
} from "@/types/database";

/* -------------------------------------------------------------------------- */
/*                     Announcements Service                                   */
/*  CRUD operations for announcements supporting ALL, CLASS, and SUBJECT       */
/*  targeting as specified in 04_Backend_MongoDB.md.                            */
/* -------------------------------------------------------------------------- */

/**
 * Creates a new announcement.
 * Only teachers and admins can create announcements.
 */
export async function createAnnouncement(
  input: AnnouncementInput
): Promise<ActionResult<AnnouncementDocument>> {
  try {
    const session = await requireAuthSession();
    if (session.role !== "TEACHER" && session.role !== "ADMIN") {
      return { success: false, error: "Only teachers and admins can create announcements." };
    }

    const validation = validateInput(announcementSchema, input);
    if (!validation.success) {
      return { success: false, error: validation.error, errors: validation.errors };
    }
    const data = validation.data;

    // If targeting a specific class, verify teacher is assigned
    if (data.targetType === "CLASS" && data.targetId && session.role === "TEACHER") {
      await requireClassAccess(session.id, data.targetId, session.role);
    }

    const announcements = await getCollection<AnnouncementDocument>("announcements");
    const now = new Date();

    const doc: Omit<AnnouncementDocument, "_id"> = {
      title: data.title,
      content: data.content,
      authorId: new ObjectId(session.id),
      authorRole: session.role,
      priority: data.priority,
      targetType: data.targetType,
      targetId: data.targetId ? new ObjectId(data.targetId) : undefined,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
      createdAt: now,
      updatedAt: now,
    };

    const result = await announcements.insertOne(doc as AnnouncementDocument);

    return {
      success: true,
      data: { ...doc, _id: result.insertedId } as AnnouncementDocument,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create announcement";
    return { success: false, error: message };
  }
}

/**
 * Retrieves announcements relevant to the current user.
 *
 * - ALL-targeted announcements are visible to everyone.
 * - CLASS-targeted announcements are visible to enrolled students and assigned teachers.
 * - SUBJECT-targeted announcements are visible to students/teachers in relevant classes.
 * - Admins see all announcements.
 */
export async function getAnnouncements(filters?: {
  targetType?: string;
  classId?: string;
  limit?: number;
  skip?: number;
}): Promise<ActionResult<AnnouncementDocument[]>> {
  try {
    const session = await requireAuthSession();

    const announcements = await getCollection<AnnouncementDocument>("announcements");
    const now = new Date();

    // Admin sees everything
    if (session.role === "ADMIN") {
      const query: Record<string, unknown> = {};
      if (filters?.targetType) query.targetType = filters.targetType;
      if (filters?.classId) query.targetId = new ObjectId(filters.classId);

      const docs = await announcements
        .find(query)
        .sort({ createdAt: -1 })
        .skip(filters?.skip ?? 0)
        .limit(filters?.limit ?? 50)
        .toArray();

      return { success: true, data: docs };
    }

    // For students and teachers, build an $or query
    const orConditions: Record<string, unknown>[] = [
      { targetType: "ALL" }, // All-student announcements
    ];

    if (session.role === "STUDENT") {
      // Add class-specific announcements for enrolled classes
      const classIds = await getStudentClassIds(session.id);
      if (classIds.length > 0) {
        orConditions.push({
          targetType: "CLASS",
          targetId: { $in: classIds },
        });
        // Subject-targeted announcements also shown to enrolled students
        orConditions.push({
          targetType: "SUBJECT",
        });
      }
    } else if (session.role === "TEACHER") {
      // Teacher-authored announcements
      orConditions.push({ authorId: new ObjectId(session.id) });

      // Class announcements for assigned classes
      const { getTeacherClassIds } = await import("@/lib/permissions/authorization");
      const classIds = await getTeacherClassIds(session.id);
      if (classIds.length > 0) {
        orConditions.push({
          targetType: "CLASS",
          targetId: { $in: classIds },
        });
      }
    }

    const query: Record<string, unknown> = {
      $or: orConditions,
      // Filter out expired announcements
      $and: [
        {
          $or: [
            { expiresAt: { $exists: false } },
            { expiresAt: null },
            { expiresAt: { $gt: now } },
          ],
        },
      ],
    };

    const docs = await announcements
      .find(query)
      .sort({ priority: -1, createdAt: -1 })
      .skip(filters?.skip ?? 0)
      .limit(filters?.limit ?? 50)
      .toArray();

    return { success: true, data: docs };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch announcements";
    return { success: false, error: message };
  }
}

/**
 * Deletes an announcement.
 * Only the author or an admin can delete.
 */
export async function deleteAnnouncement(
  announcementId: string
): Promise<ActionResult> {
  try {
    const session = await requireAuthSession();
    if (session.role !== "TEACHER" && session.role !== "ADMIN") {
      return { success: false, error: "Only teachers and admins can delete announcements." };
    }

    const announcements = await getCollection<AnnouncementDocument>("announcements");
    const existing = await announcements.findOne({
      _id: new ObjectId(announcementId),
    });

    if (!existing) {
      return { success: false, error: "Announcement not found." };
    }

    // Teachers can only delete their own announcements
    if (
      session.role === "TEACHER" &&
      existing.authorId.toHexString() !== session.id
    ) {
      return { success: false, error: "You can only delete announcements you created." };
    }

    await announcements.deleteOne({ _id: new ObjectId(announcementId) });

    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete announcement";
    return { success: false, error: message };
  }
}
