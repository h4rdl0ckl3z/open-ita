import { mkdirSync } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import sharp from "sharp";

import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";

export const runtime = "nodejs";

/**
 * Cover upload endpoint for the future admin/CMS flow. Accepts a multipart
 * upload (field `file`, optional `slug`) and writes a uniform 3:2 cover to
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
const STORAGE_DIR = path.join(process.cwd(), "public", "uploads", "covers");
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
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "file-required" },
        { status: 400 },
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { ok: false, error: "file-too-large", maxBytes: MAX_BYTES },
        { status: 413 },
      );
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
      return NextResponse.json(
        { ok: false, error: "unsupported-format" },
        { status: 415 },
      );
    }
    if (!format || !ALLOWED_FORMATS.has(format)) {
      return NextResponse.json(
        { ok: false, error: "unsupported-format" },
        { status: 415 },
      );
    }

    const slug = sanitizeSlug(
      (form.get("slug") as string | null)?.trim() || file.name,
    );
    const outputPath = path.join(STORAGE_DIR, `${slug}-1200.webp`);
    mkdirSync(STORAGE_DIR, { recursive: true });

    await sharp(buffer, { limitInputPixels: 50_000_000 })
      .rotate() // honor EXIF orientation
      .resize(COVER_WIDTH, COVER_HEIGHT, { fit: "cover", position: "centre" })
      .webp({ quality: 80 })
      .toFile(outputPath);

    return NextResponse.json({
      ok: true,
      url: `/api/covers/${slug}-1200.webp`,
      width: COVER_WIDTH,
      height: COVER_HEIGHT,
    });
  } catch (error) {
    console.error("cover upload failed:", error);
    return NextResponse.json(
      { ok: false, error: "processing-failed" },
      { status: 500 },
    );
  }
}
