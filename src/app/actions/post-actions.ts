"use server";

/**
 * OpenITA — posts (news / announcements / job postings) admin CRUD.
 * Every mutation is admin-guarded, audit-trailed (`sys_audit_logs`, module
 * `POSTS`) and revalidates the site so the public news feed picks changes
 * up. Post ids are stable slugs (`news-01`) — create rejects duplicates.
 */
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { desc, eq } from "drizzle-orm";

import { getDb } from "@/db";
import { posts, type NewPostRow, type PostRow } from "@/db/schema/content";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";
import { logAuditEvent } from "@/lib/audit";
import type { LocalizedText } from "@/types/open-ita";
import type { NewsItem } from "@/types/open-ita";

export type PostActionResult =
  | { ok: true; id: string }
  | { ok: false; error: string };

/** Input for create/update — the fields an admin edits in the form. */
export type PostInput = {
  id: string;
  itaId?: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  body: LocalizedText;
  category: LocalizedText;
  publishDate: string;
  fileUrl?: string;
  fileSize?: string;
  media?: NewsItem["media"];
};

export type { PostRow };

async function requireAdmin(): Promise<string | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  if (!user || !isAdminRole(user.role)) return null;
  return user.id;
}

/** List every post, newest publish date first. */
export async function listPosts(): Promise<PostRow[]> {
  const actorUserId = await requireAdmin();
  if (!actorUserId) return [];
  return getDb().select().from(posts).orderBy(desc(posts.publishDate));
}

function validateInput(input: PostInput): string | null {
  if (!input.id.trim()) return "post-id-required";
  if (!/^[a-z0-9-]+$/i.test(input.id.trim())) return "post-id-invalid";
  if (!input.title.th.trim() || !input.excerpt.th.trim() || !input.body.th.trim())
    return "post-th-required";
  if (!input.category.th.trim()) return "post-category-required";
  if (!input.publishDate) return "post-date-required";
  return null;
}

function toRow(input: PostInput): NewPostRow {
  return {
    id: input.id.trim(),
    itaId: input.itaId?.trim() || null,
    title: input.title,
    excerpt: input.excerpt,
    body: input.body,
    category: input.category,
    publishDate: input.publishDate,
    fileUrl: input.fileUrl?.trim() || null,
    fileSize: input.fileSize?.trim() || null,
    media: input.media ?? null,
  };
}

/** Create a post. `id` must be unique — returns an error on collision. */
export async function createPost(input: PostInput): Promise<PostActionResult> {
  const actorUserId = await requireAdmin();
  if (!actorUserId) return { ok: false, error: "401 — admin only" };
  const validationError = validateInput(input);
  if (validationError) return { ok: false, error: validationError };

  const db = getDb();
  const existing = await db.select({ id: posts.id }).from(posts).where(eq(posts.id, input.id.trim())).limit(1);
  if (existing.length > 0) return { ok: false, error: "post-id-exists" };

  const row = toRow(input);
  await db.insert(posts).values(row);
  await logAuditEvent({
    module: "POSTS",
    action: "CREATE",
    entityId: row.id,
    actorUserId,
    newValues: { title: row.title, publishDate: row.publishDate },
  });
  revalidatePath("/", "layout");
  revalidatePath("/th", "layout");
  revalidatePath("/en", "layout");
  return { ok: true, id: row.id };
}

/** Update an existing post (id is immutable — it is the key). */
export async function updatePost(
  id: string,
  input: PostInput,
): Promise<PostActionResult> {
  const actorUserId = await requireAdmin();
  if (!actorUserId) return { ok: false, error: "401 — admin only" };
  const validationError = validateInput(input);
  if (validationError) return { ok: false, error: validationError };

  const db = getDb();
  const existing = await db.select({ id: posts.id }).from(posts).where(eq(posts.id, id)).limit(1);
  if (existing.length === 0) return { ok: false, error: "post-not-found" };

  const row = toRow({ ...input, id });
  await db.update(posts).set(row).where(eq(posts.id, id));
  await logAuditEvent({
    module: "POSTS",
    action: "UPDATE",
    entityId: id,
    actorUserId,
    newValues: { title: row.title, publishDate: row.publishDate },
  });
  revalidatePath("/", "layout");
  revalidatePath("/th", "layout");
  revalidatePath("/en", "layout");
  return { ok: true, id };
}

/** Delete a post (irreversible — confirm in the UI). */
export async function deletePost(id: string): Promise<PostActionResult> {
  const actorUserId = await requireAdmin();
  if (!actorUserId) return { ok: false, error: "401 — admin only" };

  const db = getDb();
  const existing = await db.select({ id: posts.id }).from(posts).where(eq(posts.id, id)).limit(1);
  if (existing.length === 0) return { ok: false, error: "post-not-found" };

  await db.delete(posts).where(eq(posts.id, id));
  await logAuditEvent({
    module: "POSTS",
    action: "DELETE",
    entityId: id,
    actorUserId,
  });
  revalidatePath("/", "layout");
  revalidatePath("/th", "layout");
  revalidatePath("/en", "layout");
  return { ok: true, id };
}
