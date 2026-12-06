import { ObjectId, GridFSBucket } from "mongodb";
import { Readable } from "stream";
import { getDb } from "./mongodb";
import {
  validateFile,
  validateFileMimeType,
  validateFileSize,
  getMaxFileSize,
  getAllowedMimeTypes,
  type GridFSBucketName,
} from "@/lib/validators/file-validation";

export {
  validateFile,
  validateFileMimeType,
  validateFileSize,
  getMaxFileSize,
  getAllowedMimeTypes,
  type GridFSBucketName,
};

/* -------------------------------------------------------------------------- */
/*                      SadanLearn GridFS File Storage                          */
/*  Uses MongoDB GridFS for binary file storage for:                           */
/*    - notes (teacher-uploaded PDFs, worksheets)                               */
/*    - homework (teacher-attached problem sheets)                              */
/*    - submissions (student-uploaded homework files)                           */
/*    - school-assets (general school assets and images)                        */
/*                                                                             */
/*  Documents store a GridFS fileId (ObjectId) + metadata.                     */
/*  Large binary files are never stored in ordinary documents.                 */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/*                         Bucket Access                                       */
/* -------------------------------------------------------------------------- */

/**
 * Returns a GridFSBucket instance for the specified bucket name.
 */
export async function getGridFSBucket(
  bucketName: GridFSBucketName
): Promise<GridFSBucket> {
  const db = await getDb();
  return new GridFSBucket(db, { bucketName });
}

/* -------------------------------------------------------------------------- */
/*                         Upload to GridFS                                     */
/* -------------------------------------------------------------------------- */

export interface UploadResult {
  fileId: ObjectId;
  fileName: string;
  fileSize: number;
  fileMimeType: string;
}

/**
 * Uploads a file buffer to GridFS.
 *
 * @param bucketName - The GridFS bucket to upload to.
 * @param fileName - Original file name.
 * @param buffer - File content as a Buffer.
 * @param mimeType - MIME type of the file.
 * @param metadata - Optional additional metadata to store with the file.
 * @returns The upload result with fileId, name, size, and type.
 */
export async function uploadToGridFS(
  bucketName: GridFSBucketName,
  fileName: string,
  buffer: Buffer,
  mimeType: string,
  metadata?: Record<string, unknown>
): Promise<UploadResult> {
  // Validate file before uploading
  const validation = validateFile(bucketName, mimeType, buffer.length);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const bucket = await getGridFSBucket(bucketName);

  // Create a readable stream from the buffer
  const readableStream = new Readable();
  readableStream.push(buffer);
  readableStream.push(null);

  const uploadStream = bucket.openUploadStream(fileName, {
    metadata: {
      ...metadata,
      contentType: mimeType,
      originalName: fileName,
      uploadedAt: new Date(),
    },
  });

  // Pipe the readable stream to the GridFS upload stream
  await new Promise<void>((resolve, reject) => {
    readableStream
      .pipe(uploadStream)
      .on("finish", () => resolve())
      .on("error", (err) => reject(err));
  });

  return {
    fileId: uploadStream.id,
    fileName,
    fileSize: buffer.length,
    fileMimeType: mimeType,
  };
}

/* -------------------------------------------------------------------------- */
/*                       Download from GridFS                                   */
/* -------------------------------------------------------------------------- */

export interface DownloadResult {
  stream: NodeJS.ReadableStream;
  fileName: string;
  contentType: string;
  fileSize: number;
}

/**
 * Opens a download stream for a file stored in GridFS.
 *
 * @param bucketName - The GridFS bucket to download from.
 * @param fileId - The ObjectId of the file.
 * @returns A download result with the stream, filename, content type, and size.
 */
export async function downloadFromGridFS(
  bucketName: GridFSBucketName,
  fileId: ObjectId
): Promise<DownloadResult> {
  const bucket = await getGridFSBucket(bucketName);

  // Retrieve file metadata first
  const files = await bucket.find({ _id: fileId }).toArray();
  if (files.length === 0) {
    throw new Error("File not found in GridFS.");
  }

  const fileInfo = files[0];
  const stream = bucket.openDownloadStream(fileId);

  return {
    stream,
    fileName: fileInfo.filename,
    contentType: (fileInfo.metadata?.contentType as string) || "application/octet-stream",
    fileSize: fileInfo.length,
  };
}

/* -------------------------------------------------------------------------- */
/*                       Delete from GridFS                                     */
/* -------------------------------------------------------------------------- */

/**
 * Deletes a file from GridFS by its ObjectId.
 *
 * @param bucketName - The GridFS bucket.
 * @param fileId - The ObjectId of the file to delete.
 */
export async function deleteFromGridFS(
  bucketName: GridFSBucketName,
  fileId: ObjectId
): Promise<void> {
  const bucket = await getGridFSBucket(bucketName);
  await bucket.delete(fileId);
}

/**
 * Checks if a file exists in GridFS.
 */
export async function fileExistsInGridFS(
  bucketName: GridFSBucketName,
  fileId: ObjectId
): Promise<boolean> {
  const bucket = await getGridFSBucket(bucketName);
  const files = await bucket.find({ _id: fileId }).limit(1).toArray();
  return files.length > 0;
}
