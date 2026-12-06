import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth";
import {
  downloadFromGridFS,
  type GridFSBucketName,
} from "@/lib/db/gridfs";

/* -------------------------------------------------------------------------- */
/*              Secure File Streaming Route Handler                            */
/*  GET /api/files/[bucket]/[id]                                               */
/*                                                                             */
/*  Streams files from GridFS to authenticated users.                          */
/*  Validates session, bucket name, and file ID before serving.                */
/* -------------------------------------------------------------------------- */

const VALID_BUCKETS: GridFSBucketName[] = [
  "notes",
  "homework",
  "submissions",
  "school-assets",
];

function isValidBucket(bucket: string): bucket is GridFSBucketName {
  return VALID_BUCKETS.includes(bucket as GridFSBucketName);
}

function isValidObjectId(id: string): boolean {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ bucket: string; id: string }> }
): Promise<NextResponse> {
  try {
    // 1. Authenticate the user
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const { bucket, id } = await params;

    // 2. Validate bucket name
    if (!isValidBucket(bucket)) {
      return NextResponse.json(
        { error: `Invalid bucket: "${bucket}". Valid buckets: ${VALID_BUCKETS.join(", ")}` },
        { status: 400 }
      );
    }

    // 3. Validate file ID format
    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { error: "Invalid file ID format." },
        { status: 400 }
      );
    }

    // 4. Download the file from GridFS
    const fileId = new ObjectId(id);
    const download = await downloadFromGridFS(bucket, fileId);

    // 5. Convert the Node.js stream to a Web ReadableStream
    const readable = download.stream as NodeJS.ReadableStream;
    const webStream = new ReadableStream({
      start(controller) {
        readable.on("data", (chunk: Buffer) => {
          controller.enqueue(new Uint8Array(chunk));
        });
        readable.on("end", () => {
          controller.close();
        });
        readable.on("error", (err) => {
          controller.error(err);
        });
      },
    });

    // 6. Return the streaming response with appropriate headers
    return new NextResponse(webStream, {
      status: 200,
      headers: {
        "Content-Type": download.contentType,
        "Content-Disposition": `inline; filename="${encodeURIComponent(download.fileName)}"`,
        "Content-Length": String(download.fileSize),
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to retrieve file";

    if (message.includes("not found")) {
      return NextResponse.json({ error: "File not found." }, { status: 404 });
    }

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
