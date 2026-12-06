import { ObjectId } from "mongodb";
import { getCollection } from "@/lib/db/collections";
import {
  requireAuthSession,
  requireTeacherAssignment,
  requireClassAccess,
  requireNoteOwnership,
} from "@/lib/permissions/authorization";
import {
  createNoteSchema,
  updateNoteSchema,
  validateInput,
  type CreateNoteInput,
  type UpdateNoteInput,
} from "@/lib/validators/schemas";
import type { NoteDocument, ActionResult } from "@/types/database";

/* -------------------------------------------------------------------------- */
/*                         Notes Service                                       */
/*  CRUD operations for teacher-uploaded notes (linked to GridFS files).       */
/* -------------------------------------------------------------------------- */

/**
 * Creates a new note. Only teachers assigned to the class+subject can create.
 */
export async function createNote(
  input: CreateNoteInput
): Promise<ActionResult<NoteDocument>> {
  try {
    const session = await requireAuthSession();
    if (session.role !== "TEACHER" && session.role !== "ADMIN") {
      return { success: false, error: "Only teachers can create notes." };
    }

    const validation = validateInput(createNoteSchema, input);
    if (!validation.success) {
      return { success: false, error: validation.error, errors: validation.errors };
    }
    const data = validation.data;

    // Verify teacher is assigned to this class and subject
    if (session.role === "TEACHER") {
      await requireTeacherAssignment(session.id, data.classId, data.subjectId);
    }

    const notes = await getCollection<NoteDocument>("notes");
    const now = new Date();

    const doc: Omit<NoteDocument, "_id"> = {
      title: data.title,
      description: data.description,
      teacherId: new ObjectId(session.id),
      classId: new ObjectId(data.classId),
      subjectId: new ObjectId(data.subjectId),
      chapter: data.chapter,
      fileId: data.fileId ? new ObjectId(data.fileId) : undefined,
      fileName: data.fileName,
      fileSize: data.fileSize,
      fileMimeType: data.fileMimeType,
      downloadsCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    const result = await notes.insertOne(doc as NoteDocument);

    return {
      success: true,
      data: { ...doc, _id: result.insertedId } as NoteDocument,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create note";
    return { success: false, error: message };
  }
}

/**
 * Retrieves notes filtered by classId and/or subjectId.
 * Students must be enrolled in the class; teachers must be assigned.
 */
export async function getNotes(filters: {
  classId?: string;
  subjectId?: string;
  teacherId?: string;
  limit?: number;
  skip?: number;
}): Promise<ActionResult<NoteDocument[]>> {
  try {
    const session = await requireAuthSession();

    // Build query
    const query: Record<string, unknown> = {};
    if (filters.classId) {
      // Verify user has access to the class
      await requireClassAccess(session.id, filters.classId, session.role);
      query.classId = new ObjectId(filters.classId);
    }
    if (filters.subjectId) {
      query.subjectId = new ObjectId(filters.subjectId);
    }
    if (filters.teacherId) {
      query.teacherId = new ObjectId(filters.teacherId);
    }

    const notes = await getCollection<NoteDocument>("notes");
    const docs = await notes
      .find(query)
      .sort({ createdAt: -1 })
      .skip(filters.skip ?? 0)
      .limit(filters.limit ?? 50)
      .toArray();

    return { success: true, data: docs };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch notes";
    return { success: false, error: message };
  }
}

/**
 * Retrieves a single note by ID.
 */
export async function getNote(noteId: string): Promise<ActionResult<NoteDocument>> {
  try {
    const session = await requireAuthSession();

    const notes = await getCollection<NoteDocument>("notes");
    const note = await notes.findOne({ _id: new ObjectId(noteId) });

    if (!note) {
      return { success: false, error: "Note not found." };
    }

    // Verify user has access to the class this note belongs to
    await requireClassAccess(session.id, note.classId.toHexString(), session.role);

    return { success: true, data: note };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch note";
    return { success: false, error: message };
  }
}

/**
 * Updates an existing note. Only the teacher who created it (or admin) can update.
 */
export async function updateNote(
  noteId: string,
  input: UpdateNoteInput
): Promise<ActionResult<NoteDocument>> {
  try {
    const session = await requireAuthSession();
    if (session.role !== "TEACHER" && session.role !== "ADMIN") {
      return { success: false, error: "Only teachers can update notes." };
    }

    const validation = validateInput(updateNoteSchema, input);
    if (!validation.success) {
      return { success: false, error: validation.error, errors: validation.errors };
    }
    const data = validation.data;

    const notes = await getCollection<NoteDocument>("notes");
    const existing = await notes.findOne({ _id: new ObjectId(noteId) });

    if (!existing) {
      return { success: false, error: "Note not found." };
    }

    // Verify teacher ownership
    if (session.role === "TEACHER") {
      await requireNoteOwnership(session.id, existing.teacherId);
    }

    const updateFields: Record<string, unknown> = { updatedAt: new Date() };
    if (data.title !== undefined) updateFields.title = data.title;
    if (data.description !== undefined) updateFields.description = data.description;
    if (data.chapter !== undefined) updateFields.chapter = data.chapter;
    if (data.fileId !== undefined) updateFields.fileId = new ObjectId(data.fileId);
    if (data.fileName !== undefined) updateFields.fileName = data.fileName;
    if (data.fileSize !== undefined) updateFields.fileSize = data.fileSize;
    if (data.fileMimeType !== undefined) updateFields.fileMimeType = data.fileMimeType;

    const result = await notes.findOneAndUpdate(
      { _id: new ObjectId(noteId) },
      { $set: updateFields },
      { returnDocument: "after" }
    );

    if (!result) {
      return { success: false, error: "Failed to update note." };
    }

    return { success: true, data: result };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update note";
    return { success: false, error: message };
  }
}

/**
 * Deletes a note. Only the teacher who created it (or admin) can delete.
 */
export async function deleteNote(noteId: string): Promise<ActionResult> {
  try {
    const session = await requireAuthSession();
    if (session.role !== "TEACHER" && session.role !== "ADMIN") {
      return { success: false, error: "Only teachers can delete notes." };
    }

    const notes = await getCollection<NoteDocument>("notes");
    const existing = await notes.findOne({ _id: new ObjectId(noteId) });

    if (!existing) {
      return { success: false, error: "Note not found." };
    }

    // Verify teacher ownership
    if (session.role === "TEACHER") {
      await requireNoteOwnership(session.id, existing.teacherId);
    }

    await notes.deleteOne({ _id: new ObjectId(noteId) });

    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete note";
    return { success: false, error: message };
  }
}
