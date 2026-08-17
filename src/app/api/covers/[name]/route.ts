import { NextResponse } from "next/server";

import { getStorageAdapter } from "@/lib/uploads";

export const runtime = "nodejs";

/**
 * Serves covers uploaded at runtime (POST /api/covers) from whichever
 * backend `UPLOAD_TYPE` selects (local disk or S3 — the adapter handles
 * both). `next start` only serves public/ files that existed at startup, so
 * runtime uploads are streamed through this route instead. Only
 * `<slug>-1200.webp` names are accepted (no path traversal, no arbitrary
 * files).
 */
const NAME_PATTERN = /^[a-z0-9-]+-1200\.webp$/;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  if (!NAME_PATTERN.test(name)) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const data = await getStorageAdapter("covers").get(name);
  if (!data) {
    return new NextResponse("Not Found", { status: 404 });
  }
  return new NextResponse(new Uint8Array(data), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Length": String(data.length),
    },
  });
}
