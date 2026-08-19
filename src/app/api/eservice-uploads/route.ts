/**
 * OpenITA — File upload endpoint for basic e-service submissions.
 *
 * POST /api/eservice-uploads — accepts multipart/form-data with one or more
 * `file` fields and returns their storage URLs. Files are stored under
 * `public/uploads/eservices/` (or S3 when configured) and linked to the
 * submission via the `attachments` JSONB column.
 *
 * Authenticated — requires a valid session (citizens upload their own docs).
 * Max 5 MB per file, max 5 files per request. Accepted: PDF, images, DOCX.
 */
import { NextResponse } from "next/server";

import { getDb } from "@/db";
import { mediaFiles } from "@/db/schema";
import { auth } from "@/lib/auth";
import { getStorageAdapter } from "@/lib/uploads";

export const runtime = "nodejs";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_FILES = 5;
const ALLOWED_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

function sanitizeKey(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const form = await request.formData();
    const files = form
      .getAll("file")
      .filter((entry): entry is File => entry instanceof File);

    if (files.length === 0) {
      return NextResponse.json(
        { ok: false, error: "No files provided" },
        { status: 400 },
      );
    }
    if (files.length > MAX_FILES) {
      return NextResponse.json(
        { ok: false, error: `Max ${MAX_FILES} files per upload` },
        { status: 400 },
      );
    }

    const adapter = getStorageAdapter("eservices");
    const results: Array<{
      fileName: string;
      fileUrl: string;
      fileSize: number;
      fileKey: string;
      error?: string;
    }> = [];

    const timestamp = Date.now().toString(36);
    const userId = session.user.id.slice(0, 8);

    for (const file of files) {
      if (file.size > MAX_BYTES) {
        results.push({
          fileName: file.name,
          fileUrl: "",
          fileSize: file.size,
          fileKey: "",
          error: "File too large (max 5 MB)",
        });
        continue;
      }
      if (!ALLOWED_TYPES.has(file.type)) {
        results.push({
          fileName: file.name,
          fileUrl: "",
          fileSize: file.size,
          fileKey: "",
          error: "Unsupported file type",
        });
        continue;
      }

      const key = `eservices/${userId}-${timestamp}-${sanitizeKey(file.name)}`;
      const buffer = Buffer.from(await file.arrayBuffer());

      try {
        await adapter.put(key, buffer, file.type);
        const url = `/api/covers/${key}`; // reuse covers GET route for serving

        // Record in media_files for audit trail.
        try {
          if (process.env.DATABASE_URL) {
            await getDb()
              .insert(mediaFiles)
              .values({
                fileKey: key,
                fileName: file.name,
                fileUrl: url,
                fileSize: file.size,
                fileType: file.type,
                category: "media",
                uploadedBy: session.user.id,
              })
              .onConflictDoNothing({ target: mediaFiles.fileKey });
          }
        } catch {
          // Metadata is best-effort.
        }

        results.push({
          fileName: file.name,
          fileUrl: url,
          fileSize: file.size,
          fileKey: key,
        });
      } catch {
        results.push({
          fileName: file.name,
          fileUrl: "",
          fileSize: file.size,
          fileKey: "",
          error: "Upload failed",
        });
      }
    }

    return NextResponse.json({ ok: true, files: results });
  } catch (error) {
    console.error("e-service upload failed:", error);
    return NextResponse.json(
      { ok: false, error: "Upload failed" },
      { status: 500 },
    );
  }
}
