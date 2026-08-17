"use server";

/**
 * OpenITA — Dynamic (Craft.js) page content actions (`refactorCode/schema.md`
 * §2, `example_code.md`).
 *
 * `saveDynamicPage()` upserts one `dynamic_pages` row (slug + localized
 * title/meta + the serialized Craft.js `layout_nodes` tree + `content_blocks`
 * fallback) so an admin page editor can persist pages. Slug uniqueness is
 * enforced across BOTH page stores — `dynamic_pages` (Craft.js) and `pages`
 * (Tiptap) — because they resolve at the same public `[slug]` route
 * (`dynamic_pages` wins), so a colliding slug would make the Tiptap page
 * unreachable. Admin-guarded and audit-trailed (`sys_audit_logs`, module
 * `DYNAMIC_PAGE`).
 */
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import { dynamicPages } from "@/db/schema/navigation";
import { pages } from "@/db/schema/pages";
import type {
  CraftSerializedNodes,
  DynamicBlock,
} from "@/db/schema/navigation";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";
import { logAuditEvent } from "@/lib/audit";
import type { LocalizedText } from "@/types/open-ita";

export type SaveDynamicPageResult =
  | { ok: true }
  | { ok: false; error: string };

/** Throws when the caller is not an authenticated admin (shared guard). */
async function requireAdmin(): Promise<{ id: string }> {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  if (!user || !isAdminRole(user.role)) {
    throw new Error("Unauthorized — admin session required");
  }
  return { id: user.id };
}

/** Normalize a slug the same way the public route matches it. */
function normalizeSlug(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, "-");
}

/**
 * Save a dynamic page. `previousSlug` is the page's current slug when editing
 * (empty/undefined when creating): it lets the action rename the row instead
 * of silently overwriting whatever already sits at the new slug. A slug that
 * already exists in `dynamic_pages` (same table) OR in `pages` (Tiptap — the
 * cross-table check) is rejected.
 */
export async function saveDynamicPage(params: {
  slug: string;
  previousSlug?: string;
  title: LocalizedText;
  metaDescription?: LocalizedText | null;
  layoutNodes: CraftSerializedNodes;
  contentBlocks: DynamicBlock[];
  isPublished: boolean;
}): Promise<SaveDynamicPageResult> {
  try {
    const user = await requireAdmin();

    const {
      slug,
      title,
      metaDescription,
      layoutNodes,
      contentBlocks,
      isPublished,
    } = params;
    const db = getDb();
    const newSlug = normalizeSlug(slug);
    const previousSlug = params.previousSlug
      ? normalizeSlug(params.previousSlug)
      : undefined;
    if (!newSlug) {
      return { ok: false, error: "Slug is required (e.g. about)" };
    }
    if (!title?.th) {
      return { ok: false, error: "Title must include a Thai (th) translation" };
    }
    if (!layoutNodes || typeof layoutNodes !== "object") {
      return { ok: false, error: "layoutNodes must be a valid JSON object" };
    }

    // Renaming to a different slug? Make sure the target is free in both stores.
    if (previousSlug && previousSlug !== newSlug) {
      const [pagesTaken] = await db
        .select({ id: pages.id })
        .from(pages)
        .where(eq(pages.slug, newSlug))
        .limit(1);
      if (pagesTaken) {
        return {
          ok: false,
          error: `Slug "${newSlug}" is already used by a Tiptap page`,
        };
      }
      const [dynamicTaken] = await db
        .select({ id: dynamicPages.id })
        .from(dynamicPages)
        .where(eq(dynamicPages.slug, newSlug))
        .limit(1);
      if (dynamicTaken) {
        return {
          ok: false,
          error: `Slug "${newSlug}" is already used by another dynamic page`,
        };
      }
    }

    // Cross-table collision: the same slug must not exist in `pages` (Tiptap).
    const [tiptapTaken] = await db
      .select({ id: pages.id })
      .from(pages)
      .where(eq(pages.slug, newSlug))
      .limit(1);
    if (tiptapTaken) {
      return {
        ok: false,
        error: `Slug "${newSlug}" is already used by a Tiptap page`,
      };
    }

    const isNew = !previousSlug;
    if (isNew) {
      // Fresh create — a same-table row with this slug is also a collision.
      const [existing] = await db
        .select({ id: dynamicPages.id })
        .from(dynamicPages)
        .where(eq(dynamicPages.slug, newSlug))
        .limit(1);
      if (existing) {
        return {
          ok: false,
          error: `Slug "${newSlug}" is already used by another dynamic page`,
        };
      }
      await db.insert(dynamicPages).values({
        slug: newSlug,
        title,
        metaDescription: metaDescription ?? null,
        layoutNodes,
        contentBlocks,
        isPublished,
      });
    } else if (previousSlug !== newSlug) {
      await db
        .update(dynamicPages)
        .set({
          slug: newSlug,
          title,
          metaDescription: metaDescription ?? null,
          layoutNodes,
          contentBlocks,
          isPublished,
          updatedAt: new Date(),
        })
        .where(eq(dynamicPages.slug, previousSlug));
    } else {
      await db
        .update(dynamicPages)
        .set({
          title,
          metaDescription: metaDescription ?? null,
          layoutNodes,
          contentBlocks,
          isPublished,
          updatedAt: new Date(),
        })
        .where(eq(dynamicPages.slug, newSlug));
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
    console.error("Failed to save dynamic page:", error);
    return { ok: false, error: "Database transaction failed" };
  }
}

/** Delete one dynamic page by slug. Admin-guarded and audit-trailed. */
export async function deleteDynamicPage(
  slug: string,
): Promise<SaveDynamicPageResult> {
  try {
    const user = await requireAdmin();

    const db = getDb();
    const [existing] = await db
      .select({ id: dynamicPages.id, title: dynamicPages.title })
      .from(dynamicPages)
      .where(eq(dynamicPages.slug, slug))
      .limit(1);
    if (!existing) {
      return { ok: false, error: "Page not found" };
    }

    await db.delete(dynamicPages).where(eq(dynamicPages.slug, slug));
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
    console.error("Failed to delete dynamic page:", error);
    return { ok: false, error: "Database transaction failed" };
  }
}

/** Toggle publish state from the admin list (audit-logged UPDATE). */
export async function toggleDynamicPagePublish(
  slug: string,
  isPublished: boolean,
): Promise<SaveDynamicPageResult> {
  try {
    const user = await requireAdmin();

    const db = getDb();
    const [existing] = await db
      .select({ id: dynamicPages.id, title: dynamicPages.title })
      .from(dynamicPages)
      .where(eq(dynamicPages.slug, slug))
      .limit(1);
    if (!existing) {
      return { ok: false, error: "Page not found" };
    }

    await db
      .update(dynamicPages)
      .set({ isPublished, updatedAt: new Date() })
      .where(eq(dynamicPages.id, existing.id));
    await logAuditEvent({
      module: "DYNAMIC_PAGE",
      action: "UPDATE",
      entityId: slug,
      actorUserId: user.id,
      metadata: { isPublished, title: existing.title },
    });

    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    console.error("Failed to toggle dynamic page publish state:", error);
    return { ok: false, error: "Database transaction failed" };
  }
}
