import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * Serves covers uploaded at runtime (POST /api/covers). `next start` only
 * serves public/ files that existed at startup, so runtime uploads are
 * streamed from the storage dir instead. Only `<slug>-1200.webp` names are
 * accepted (no path traversal, no arbitrary files).
 */
const STORAGE_DIR = path.join(process.cwd(), "public", "uploads", "covers");
const NAME_PATTERN = /^[a-z0-9-]+-1200\.webp$/;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  if (!NAME_PATTERN.test(name)) {
    return new NextResponse("Not Found", { status: 404 });
  }

  try {
    const data = await readFile(path.join(STORAGE_DIR, name));
    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Length": String(data.length),
      },
    });
  } catch {
    return new NextResponse("Not Found", { status: 404 });
  }
}
