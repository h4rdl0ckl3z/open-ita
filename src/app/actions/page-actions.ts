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
 * Save a Tiptap page. `previousSlug` is the page's current slug when editing
 * (empty/undefined when creating): it lets the action rename the row instead
 * of silently overwriting whatever already sits at the new slug.
 *
 * Slug uniqueness is enforced across BOTH page stores — `pages` (Tiptap)
 * and `dynamic_pages` (Craft.js) — because they resolve at the same public
 * `[slug]` route (`dynamic_pages` wins), so a colliding slug would make the
 * new page unreachable. Requires an admin session.
 */
export async function savePageContent(params: {
  slug: string;
  previousSlug?: string;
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
    const newSlug = slug.trim().toLowerCase().replace(/\s+/g, "-");
    const previousSlug = params.previousSlug?.trim().toLowerCase() || undefined;
    if (!newSlug) {
      return { ok: false, error: "Slug is required (e.g. about)" };
    }

    // Renaming to a different slug? Make sure the target is free in `pages`.
    if (previousSlug && previousSlug !== newSlug) {
      const [taken] = await db
        .select({ id: pages.id })
        .from(pages)
        .where(eq(pages.slug, newSlug))
        .limit(1);
      if (taken) {
        return { ok: false, error: `Slug \"${newSlug}\" is already used by another page` };
      }
    }

    // Cross-table collision: the same slug must not exist in `dynamic_pages`
    // (Craft.js pages win at the public `[slug]` route).
    const { dynamicPages } = await import("@/db/schema/navigation");
    const [dynamicTaken] = await db
      .select({ id: dynamicPages.id })
      .from(dynamicPages)
      .where(eq(dynamicPages.slug, newSlug))
      .limit(1);
    if (dynamicTaken) {
      return {
        ok: false,
        error: `Slug \"${newSlug}\" is already used by a dynamic (Craft.js) page`,
      };
    }

    const isNew = !previousSlug;
    if (isNew) {
      // Fresh create — a same-table row with this slug is also a collision
      // (the old code silently updated it, which lost data).
      const [existing] = await db
        .select({ id: pages.id })
        .from(pages)
        .where(eq(pages.slug, newSlug))
        .limit(1);
      if (existing) {
        return { ok: false, error: `Slug \"${newSlug}\" is already used by another page` };
      }
      await db.insert(pages).values({ slug: newSlug, title, content: tiptapContent });
    } else if (previousSlug !== newSlug) {
      await db
        .update(pages)
        .set({ slug: newSlug, title, content: tiptapContent, updatedAt: new Date() })
        .where(eq(pages.slug, previousSlug));
    } else {
      await db
        .update(pages)
        .set({ title, content: tiptapContent, updatedAt: new Date() })
        .where(eq(pages.slug, newSlug));
    }

    await logAuditEvent({
      module: "DYNAMIC_PAGE",
      action: isNew ? "CREATE" : "UPDATE",
      entityId: newSlug,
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
