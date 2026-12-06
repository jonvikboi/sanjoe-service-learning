/* -------------------------------------------------------------------------- */
/*                    GridFS File Validation Helpers                           */
/*  Pure validation functions for file MIME types and sizes across buckets.    */
/* -------------------------------------------------------------------------- */

/** Allowed GridFS bucket names */
export type GridFSBucketName = "notes" | "homework" | "submissions" | "school-assets";

/** Allowed MIME types for file uploads */
const ALLOWED_MIME_TYPES: Record<GridFSBucketName, string[]> = {
  notes: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image/png",
    "image/jpeg",
  ],
  homework: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image/png",
    "image/jpeg",
  ],
  submissions: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image/png",
    "image/jpeg",
  ],
  "school-assets": [
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/svg+xml",
    "application/pdf",
  ],
};

/** Maximum file sizes per bucket (in bytes) */
const MAX_FILE_SIZES: Record<GridFSBucketName, number> = {
  notes: 25 * 1024 * 1024,          // 25 MB
  homework: 25 * 1024 * 1024,       // 25 MB
  submissions: 10 * 1024 * 1024,    // 10 MB
  "school-assets": 10 * 1024 * 1024, // 10 MB
};

/** Validates a file's MIME type against the allowed types for the bucket. */
export function validateFileMimeType(
  bucketName: GridFSBucketName,
  mimeType: string
): { valid: boolean; error?: string } {
  const allowed = ALLOWED_MIME_TYPES[bucketName];
  if (!allowed.includes(mimeType)) {
    return {
      valid: false,
      error: `File type "${mimeType}" is not allowed for ${bucketName}. Allowed types: ${allowed.join(", ")}`,
    };
  }
  return { valid: true };
}

/** Validates file size against the maximum allowed for the bucket. */
export function validateFileSize(
  bucketName: GridFSBucketName,
  sizeInBytes: number
): { valid: boolean; error?: string } {
  const max = MAX_FILE_SIZES[bucketName];
  if (sizeInBytes > max) {
    const maxMB = Math.round(max / (1024 * 1024));
    return {
      valid: false,
      error: `File size exceeds the ${maxMB}MB limit for ${bucketName}.`,
    };
  }
  return { valid: true };
}

/** Combined file validation for type and size. */
export function validateFile(
  bucketName: GridFSBucketName,
  mimeType: string,
  sizeInBytes: number
): { valid: boolean; error?: string } {
  const typeCheck = validateFileMimeType(bucketName, mimeType);
  if (!typeCheck.valid) return typeCheck;

  const sizeCheck = validateFileSize(bucketName, sizeInBytes);
  if (!sizeCheck.valid) return sizeCheck;

  return { valid: true };
}

/** Returns the maximum allowed file size for a bucket (in bytes). */
export function getMaxFileSize(bucketName: GridFSBucketName): number {
  return MAX_FILE_SIZES[bucketName];
}

/** Returns the allowed MIME types for a bucket. */
export function getAllowedMimeTypes(bucketName: GridFSBucketName): string[] {
  return [...ALLOWED_MIME_TYPES[bucketName]];
}
