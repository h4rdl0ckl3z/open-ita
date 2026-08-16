"use server";

/**
 * OpenITA — Tiptap page content actions (`refactorCode/tiptap.md` §3).
 *
 * `savePageContent()` upserts one `pages` row (slug + localized title +
 * bilingual Tiptap JSON body) so an admin page editor can persist
 * `editor.getJSON()` output natively as JSONB. Admin-guarded (same policy as
 * `/api/web-settings` and the theme editor) and audit-trailed via
 * `sys_audit_logs` (module `DYNAMIC_PAGE`).
 */
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import { pages, type LocalizedTiptapContent } from "@/db/schema";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";
import { logAuditEvent } from "@/lib/audit";
import type { LocalizedText } from "@/types/open-ita";

export type SavePageResult =
  | { ok: true }
  | { ok: false; error: string };

/**
 * Upsert a Tiptap page by slug. Requires an admin session
 * (`pages` content is authored by the organisation, not the public).
 */
export async function savePageContent(params: {
  slug: string;
  title: LocalizedText;
  tiptapContent: LocalizedTiptapContent;
}): Promise<SavePageResult> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    const user = session?.user;
    if (!user || !isAdminRole(user.role)) {
      return { ok: false, error: "Unauthorized — admin session required" };
    }

    const { slug, title, tiptapContent } = params;
    const db = getDb();

    const existing = await db
      .select({ id: pages.id })
      .from(pages)
      .where(eq(pages.slug, slug))
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(pages)
        .set({ title, content: tiptapContent, updatedAt: new Date() })
        .where(eq(pages.slug, slug));
    } else {
      await db.insert(pages).values({ slug, title, content: tiptapContent });
    }

    await logAuditEvent({
      module: "DYNAMIC_PAGE",
      action: existing.length > 0 ? "UPDATE" : "CREATE",
      entityId: slug,
      actorUserId: user.id,
      metadata: { title },
    });

    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    console.error("Failed to save Tiptap content:", error);
    return { ok: false, error: "Database transaction failed" };
  }
}

/**
 * Delete one Tiptap page by slug. Admin-guarded and audit-trailed (module
 * `DYNAMIC_PAGE`, action `DELETE`) — completes the pages CRUD cycle that
 * `savePageContent()` (create/update) and `getPages()` / `getPageBySlug()`
 * (read) already cover.
 */
export async function deletePage(slug: string): Promise<SavePageResult> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    const user = session?.user;
    if (!user || !isAdminRole(user.role)) {
      return { ok: false, error: "Unauthorized — admin session required" };
    }

    const db = getDb();
    const [existing] = await db
      .select({ id: pages.id, title: pages.title })
      .from(pages)
      .where(eq(pages.slug, slug))
      .limit(1);
    if (!existing) {
      return { ok: false, error: "Page not found" };
    }

    await db.delete(pages).where(eq(pages.slug, slug));
    await logAuditEvent({
      module: "DYNAMIC_PAGE",
      action: "DELETE",
      entityId: slug,
      actorUserId: user.id,
      metadata: { title: existing.title },
    });

    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    console.error("Failed to delete Tiptap content:", error);
    return { ok: false, error: "Database transaction failed" };
  }
}
