"use server";

/**
 * OpenITA — media file admin actions. Lists the `media_files` metadata
 * table (newest first) for the settings panel and deletes a file from both
 * the storage backend (via `src/lib/uploads.ts` — local disk or S3,
 * whichever `UPLOAD_TYPE` selects) and the metadata row, with an audit
 * trail (`sys_audit_logs`, module `MEDIA`). Admin-guarded like every other
 * admin mutation.
 */
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import {
  and,
  desc,
  eq,
  gte,
  like,
  lte,
  not,
  or,
  type SQL,
} from "drizzle-orm";

import { getDb } from "@/db";
import { mediaFiles, type MediaFileRow } from "@/db/schema/files";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";
import { logAuditEvent } from "@/lib/audit";
import { getStorageAdapter } from "@/lib/uploads";

async function requireAdmin(): Promise<string | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  if (!user || !isAdminRole(user.role)) return null;
  return user.id;
}

/** File-type buckets shown in the settings panel filter. */
export type MediaTypeFilter = "all" | "image" | "pdf" | "other";

export interface MediaFileFilters {
  /** Bucket by MIME type — image/*, PDFs, or anything else. */
  type?: MediaTypeFilter;
  /** Inclusive `YYYY-MM-DD` lower bound on `created_at`. */
  from?: string;
  /** Inclusive `YYYY-MM-DD` upper bound on `created_at`. */
  to?: string;
}

/**
 * List uploaded-file metadata (newest first), optionally filtered by file
 * type and upload date range. Filtering happens in the DB so the panel can
 * browse more than the initial screenful.
 */
export async function listMediaFiles(
  filters: MediaFileFilters = {},
  limit = 200,
): Promise<MediaFileRow[]> {
  const actorUserId = await requireAdmin();
  if (!actorUserId) return [];

  // Clamp the page size so a hand-crafted call can't force a giant result set.
  const safeLimit = Math.min(Math.max(Math.floor(limit), 1), 500);

  const conditions: SQL[] = [];
  const { type, from, to } = filters;
  if (type && type !== "all") {
    const isImage = like(mediaFiles.fileType, "image/%");
    const isPdf = or(
      like(mediaFiles.fileType, "application/pdf"),
      like(mediaFiles.fileUrl, "%.pdf"),
    )!;
    if (type === "image") conditions.push(isImage);
    else if (type === "pdf") conditions.push(isPdf);
    else conditions.push(not(isImage), not(isPdf));
  }
  if (from) conditions.push(gte(mediaFiles.createdAt, new Date(`${from}T00:00:00`)));
  if (to) conditions.push(lte(mediaFiles.createdAt, new Date(`${to}T23:59:59`)));

  const base = getDb().select().from(mediaFiles);
  return conditions.length > 0
    ? base
        .where(and(...conditions))
        .orderBy(desc(mediaFiles.createdAt))
        .limit(safeLimit)
    : base.orderBy(desc(mediaFiles.createdAt)).limit(safeLimit);
}

/**
 * Storage kind for a media row, derived from its public URL prefix — used
 * to pick the right adapter directory (covers → `covers`). Rows outside a
 * known prefix are removed from the metadata only.
 */
function storageKindForUrl(fileUrl: string): string | null {
  if (fileUrl.startsWith("/api/covers/")) return "covers";
  return null;
}

/** Delete a file: storage backend (best-effort) + metadata row + audit. */
export async function deleteMediaFile(
  fileId: number,
): Promise<{ ok: boolean; error?: string }> {
  const actorUserId = await requireAdmin();
  if (!actorUserId) return { ok: false, error: "401 — admin only" };

  const db = getDb();
  const [row] = await db
    .select()
    .from(mediaFiles)
    .where(eq(mediaFiles.id, fileId))
    .limit(1);
  if (!row) return { ok: false, error: "file not found" };

  const kind = storageKindForUrl(row.fileUrl);
  if (kind) {
    try {
      await getStorageAdapter(kind).delete(row.fileKey);
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : "storage delete failed",
      };
    }
  }

  await db.delete(mediaFiles).where(eq(mediaFiles.id, fileId));
  await logAuditEvent({
    module: "MEDIA",
    action: "DELETE",
    entityId: String(fileId),
    actorUserId,
    oldValues: {
      fileKey: row.fileKey,
      fileName: row.fileName,
      fileUrl: row.fileUrl,
    },
  });
  revalidatePath("/", "layout");
  return { ok: true };
}
