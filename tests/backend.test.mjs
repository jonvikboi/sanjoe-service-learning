import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  createNoteSchema,
  createHomeworkSchema,
  submissionSchema,
  announcementSchema,
  studyPlanSchema,
  validateInput,
} from "../src/lib/validators/schemas.ts";
import {
  validateFileMimeType,
  validateFileSize,
  validateFile,
  getMaxFileSize,
  getAllowedMimeTypes,
} from "../src/lib/validators/file-validation.ts";

const VALID_ID = "507f1f77bcf86cd799439011";
const VALID_ISO_DATE = "2026-12-15T10:00:00.000Z";

describe("Backend Zod Validation Schemas", () => {
  it("validates createNoteSchema with valid input", () => {
    const result = validateInput(createNoteSchema, {
      title: "Quadratic Equations Notes",
      description: "Chapter 4 summary",
      classId: VALID_ID,
      subjectId: VALID_ID,
      chapter: "Chapter 4",
      fileId: VALID_ID,
    });
    assert.equal(result.success, true);
  });

  it("rejects createNoteSchema with invalid ObjectId", () => {
    const result = validateInput(createNoteSchema, {
      title: "Notes",
      classId: "not-an-object-id",
      subjectId: VALID_ID,
    });
    assert.equal(result.success, false);
    if (!result.success) {
      assert.ok(result.errors.classId);
    }
  });

  it("validates createHomeworkSchema with valid input", () => {
    const result = validateInput(createHomeworkSchema, {
      title: "Math Worksheet 1",
      instructions: "Complete all 10 exercises.",
      classId: VALID_ID,
      subjectId: VALID_ID,
      dueDate: VALID_ISO_DATE,
    });
    assert.equal(result.success, true);
  });

  it("rejects createHomeworkSchema with invalid date format", () => {
    const result = validateInput(createHomeworkSchema, {
      title: "Math Worksheet 1",
      instructions: "Complete all 10 exercises.",
      classId: VALID_ID,
      subjectId: VALID_ID,
      dueDate: "next friday",
    });
    assert.equal(result.success, false);
    if (!result.success) {
      assert.ok(result.errors.dueDate);
    }
  });

  it("validates submissionSchema", () => {
    const result = validateInput(submissionSchema, {
      homeworkId: VALID_ID,
      fileId: VALID_ID,
      notes: "Completed all problems.",
    });
    assert.equal(result.success, true);
  });

  it("validates announcementSchema for ALL target without targetId", () => {
    const result = validateInput(announcementSchema, {
      title: "School Holiday",
      content: "School will remain closed tomorrow.",
      priority: "HIGH",
      targetType: "ALL",
    });
    assert.equal(result.success, true);
  });

  it("rejects announcementSchema for CLASS target when targetId is missing", () => {
    const result = validateInput(announcementSchema, {
      title: "Class 8A Notice",
      content: "Bring your lab coat.",
      priority: "NORMAL",
      targetType: "CLASS",
    });
    assert.equal(result.success, false);
    if (!result.success) {
      assert.ok(result.errors.targetId);
    }
  });

  it("validates studyPlanSchema", () => {
    const result = validateInput(studyPlanSchema, {
      title: "Final Exam Prep",
      examDate: VALID_ISO_DATE,
      subjects: [
        { subjectId: VALID_ID, subjectName: "Mathematics", weight: 50 },
        { subjectId: VALID_ID, subjectName: "Science", weight: 50 },
      ],
    });
    assert.equal(result.success, true);
  });
});

describe("GridFS File Validation", () => {
  it("allows PDFs in notes, homework, and submissions buckets", () => {
    assert.equal(validateFileMimeType("notes", "application/pdf").valid, true);
    assert.equal(validateFileMimeType("homework", "application/pdf").valid, true);
    assert.equal(validateFileMimeType("submissions", "application/pdf").valid, true);
  });

  it("rejects executable or disallowed MIME types", () => {
    const res = validateFileMimeType("submissions", "application/x-msdownload");
    assert.equal(res.valid, false);
    assert.ok(res.error?.includes("not allowed"));
  });

  it("enforces 25MB limit for notes and 10MB limit for submissions", () => {
    assert.equal(getMaxFileSize("notes"), 25 * 1024 * 1024);
    assert.equal(getMaxFileSize("submissions"), 10 * 1024 * 1024);

    // 15MB is valid for notes, invalid for submissions
    const fifteenMB = 15 * 1024 * 1024;
    assert.equal(validateFileSize("notes", fifteenMB).valid, true);
    assert.equal(validateFileSize("submissions", fifteenMB).valid, false);
  });

  it("validates combined file check", () => {
    assert.equal(validateFile("notes", "image/png", 1024).valid, true);
    assert.equal(validateFile("notes", "text/javascript", 1024).valid, false);
    assert.ok(getAllowedMimeTypes("school-assets").includes("image/webp"));
  });
});
