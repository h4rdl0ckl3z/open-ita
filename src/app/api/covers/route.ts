import { NextResponse } from "next/server";
import sharp from "sharp";

import { getDb } from "@/db";
import { mediaFiles } from "@/db/schema";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";
import { getStorageAdapter } from "@/lib/uploads";

export const runtime = "nodejs";

/**
 * Cover upload endpoint for the future admin/CMS flow. Accepts a multipart
 * upload (one or more `file` fields, optional `slug` for single-file
 * callers) and writes uniform 3:2 covers to
 * the runtime storage dir (`public/uploads/covers/<slug>-1200.webp`, git-
 * ignored), served back at `/api/covers/<slug>-1200.webp` — the same sharp
 * pipeline as `scripts/process-covers.mjs`, so covers are never cropped by
 * the browser's `object-cover` (every cover surface uses aspect-[3/2]).
 *
 * Runtime uploads are NOT written to `public/images/` because `next start`
 * enumerates public assets at startup — a file added later wouldn't be
 * served until restart, so the GET `/api/covers/[name]` route streams them.
 *
 * Admin-only: the POST handler verifies a Better Auth session with role
 * `admin` (see src/lib/auth-guard.ts) before accepting uploads — the same
 * policy as saveTheme/saveSiteConfig/sendNotification. GET /api/covers/[name]
 * (serving stored files) stays public.
 */
const MAX_BYTES = 8 * 1024 * 1024;
const COVER_WIDTH = 1200;
const COVER_HEIGHT = 800; // 3:2
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp", "avif", "gif"]);

/** ASCII slug so the returned URL never needs encoding surprises. */
function sanitizeSlug(input: string): string {
  const slug = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || `cover-${Date.now()}`;
}

export async function POST(request: Request) {
  // Admin-only upload endpoint. Rejects anonymous visitors and non-admin
  // users before touching the form body (mirrors getAdminSession).
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user || !isAdminRole(session.user.role)) {
      return NextResponse.json(
        { ok: false, error: "unauthorized" },
        { status: 401 },
      );
    }
    const form = await request.formData();
    // Accept one or more `file` fields — `getAll` returns one File when a
    // single-file caller posts one field, so every existing client keeps
    // working unchanged.
    const files = form
      .getAll("file")
      .filter((entry): entry is File => entry instanceof File);
    if (files.length === 0) {
      return NextResponse.json(
        { ok: false, error: "file-required" },
        { status: 400 },
      );
    }

    const slugSeed =
      (form.get("slug") as string | null)?.trim() || "cover";
    // Unique slugs within one batch so two same-named files never collide
    // (e.g. two `photo.png` → `photo-2-1200.webp`).
    const usedSlugs = new Set<string>();
    const results: {
      url: string;
      width: number;
      height: number;
      name: string;
      error?: string;
    }[] = [];

    for (const file of files) {
      if (file.size > MAX_BYTES) {
        results.push({
          url: "",
          width: 0,
          height: 0,
          name: file.name,
          error: "file-too-large",
        });
        continue;
      }

      const buffer = Buffer.from(await file.arrayBuffer());

      // Decode to detect the real format; a non-image upload throws here.
      // limitInputPixels caps decompression-bomb PNG/GIF inputs (sharp's default
      // is already ~268MP; a tighter cap keeps the demo endpoint cheap).
      let format: string | undefined;
      try {
        format = (
          await sharp(buffer, { limitInputPixels: 50_000_000 }).metadata()
        ).format;
      } catch {
        results.push({
          url: "",
          width: 0,
          height: 0,
          name: file.name,
          error: "unsupported-format",
        });
        continue;
      }
      if (!format || !ALLOWED_FORMATS.has(format)) {
        results.push({
          url: "",
          width: 0,
          height: 0,
          name: file.name,
          error: "unsupported-format",
        });
        continue;
      }

      // Single-file callers pass a `slug` (org-chart node photos); a batch
      // falls back to each file's own name.
      let slug = sanitizeSlug(files.length > 1 ? file.name : slugSeed);
      let counter = 2;
      while (usedSlugs.has(slug)) slug = `${sanitizeSlug(files.length > 1 ? file.name : slugSeed)}-${counter++}`;
      usedSlugs.add(slug);
      const key = `${slug}-1200.webp`;

      // Storage backend comes from `UPLOAD_TYPE` (`src/lib/uploads.ts`): local
      // disk or S3 — both expose the same put() interface.
      const webp = await sharp(buffer, { limitInputPixels: 50_000_000 })
        .rotate() // honor EXIF orientation
        .resize(COVER_WIDTH, COVER_HEIGHT, { fit: "cover", position: "centre" })
        .webp({ quality: 80 })
        .toBuffer();
      await getStorageAdapter("covers").put(key, webp, "image/webp");

      const url = `/api/covers/${key}`;

      // Record the upload in `media_files` (`docs/update/1.md` §2) so uploaded
      // evidence leaves an audit trail even though files live on disk. Skip
      // silently when no database is configured (demo mode).
      try {
        if (process.env.DATABASE_URL) {
          await getDb()
            .insert(mediaFiles)
            .values({
              fileKey: key,
              fileName: file.name,
              fileUrl: url,
              fileSize: file.size,
              fileType: "image/webp",
              category: ((form.get("category") as string | null) ??
                "media") as "oit_evidence" | "news_gallery" | "procurement" | "media",
              uploadedBy: session.user?.id ?? null,
            })
            .onConflictDoNothing({ target: mediaFiles.fileKey });
        }
      } catch (error) {
        // Metadata is best-effort — a failed insert must not break the upload.
        console.error("media_files record failed:", error);
      }

      results.push({
        url,
        width: COVER_WIDTH,
        height: COVER_HEIGHT,
        name: file.name,
      });
    }

    // Backward-compatible response: a single file keeps the old
    // `{ok, url, width, height}` shape (org-chart reads `data.url`); batches
    // get `{ok, files: [...]}` with per-file errors.
    if (files.length === 1) {
      const only = results[0];
      if (only?.error) {
        return NextResponse.json(
          { ok: false, error: only.error },
          { status: only.error === "file-too-large" ? 413 : 415 },
        );
      }
      return NextResponse.json({
        ok: true,
        url: only.url,
        width: only.width,
        height: only.height,
      });
    }
    return NextResponse.json({ ok: true, files: results });
  } catch (error) {
    console.error("cover upload failed:", error);
    return NextResponse.json(
      { ok: false, error: "processing-failed" },
      { status: 500 },
    );
  }
}
