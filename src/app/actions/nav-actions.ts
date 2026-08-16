"use server";

/**
 * OpenITA — Navigation admin actions (`refactorCode/schema.md` §1).
 *
 * CRUD + reordering for the DB-backed main menu (`sys_navigation`), which
 * the public chrome renders via `getSiteNavLinks()` (src/lib/data-service).
 * Every write is admin-guarded, audit-trailed (`sys_audit_logs`, module
 * `NAVIGATION`) and revalidates the site chrome so the header / footer /
 * sitemap pick the change up immediately.
 */
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { and, asc, desc, eq, isNull, max, sql } from "drizzle-orm";

import { getDb } from "@/db";
import { sysNavigation } from "@/db/schema/navigation";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";
import { logAuditEvent } from "@/lib/audit";
import type { LocalizedText } from "@/types/open-ita";

export type NavActionResult = { ok: true } | { ok: false; error: string };

async function requireAdmin(): Promise<string | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  if (!user || !isAdminRole(user.role)) return null;
  return user.id;
}

/** Invalidate every surface that renders the nav tree — revalidates the
 *  public chrome paths (the nav rows themselves are per-request React
 *  `cache()`, so no tag store exists to clear). */
function revalidateSiteNav(): void {
  revalidatePath("/", "layout");
  revalidatePath("/th", "layout");
  revalidatePath("/en", "layout");
  revalidatePath("/th/sitemap", "page");
  revalidatePath("/en/sitemap", "page");
}

/**
 * Insert or update one menu item. New rows are appended after the current
 * last sibling (sortOrder = max + 1); updates keep the explicit order. A
 * missing English title falls back to the Thai one so the tree always has
 * both languages for the bilingual chrome.
 */
export async function saveNavItem(params: {
  id?: number;
  titleTh: string;
  titleEn: string;
  /** Lucide icon key rendered by the bottom nav (optional). */
  icon?: string;
  internalUrl?: string;
  externalUrl?: string;
  target: "_self" | "_blank";
  sortOrder?: number;
  parentId?: number | null;
  isActive: boolean;
}): Promise<NavActionResult> {
  try {
    const actorUserId = await requireAdmin();
    if (!actorUserId) {
      return { ok: false, error: "Unauthorized — admin session required" };
    }

    const titleTh = params.titleTh.trim();
    const titleEn = params.titleEn.trim();
    if (!titleTh && !titleEn) {
      return { ok: false, error: "Title is required (Thai or English)" };
    }
    if (params.parentId != null && params.parentId === params.id) {
      return { ok: false, error: "A menu item cannot be its own parent" };
    }

    const db = getDb();
    const navTitle: LocalizedText = { th: titleTh, en: titleEn || titleTh };
    const url =
      params.internalUrl?.trim() || params.externalUrl?.trim() || null;

    if (params.id) {
      await db
        .update(sysNavigation)
        .set({
          navTitle,
          icon: params.icon?.trim() || null,
          internalUrl: params.internalUrl?.trim() || null,
          externalUrl: params.externalUrl?.trim() || null,
          target: params.target,
          parentId: params.parentId ?? null,
          isActive: params.isActive,
        })
        .where(eq(sysNavigation.id, params.id));
      await logAuditEvent({
        module: "NAVIGATION",
        action: "UPDATE",
        entityId: String(params.id),
        actorUserId,
        metadata: { title: navTitle, url, isActive: params.isActive },
      });
    } else {
      // Append after the last sibling at the target level.
      const [aggregate] = await db
        .select({ next: max(sysNavigation.sortOrder) })
        .from(sysNavigation)
        .where(
          params.parentId != null
            ? eq(sysNavigation.parentId, params.parentId)
            : isNull(sysNavigation.parentId),
        );
      const sortOrder = (aggregate?.next ?? 0) + 1;
      const [row] = await db
        .insert(sysNavigation)
        .values({
          navTitle,
          icon: params.icon?.trim() || null,
          internalUrl: params.internalUrl?.trim() || null,
          externalUrl: params.externalUrl?.trim() || null,
          target: params.target,
          sortOrder,
          parentId: params.parentId ?? null,
          isActive: params.isActive,
        })
        .returning({ id: sysNavigation.id });
      await logAuditEvent({
        module: "NAVIGATION",
        action: "CREATE",
        entityId: row ? String(row.id) : undefined,
        actorUserId,
        metadata: { title: navTitle, url, isActive: params.isActive },
      });
    }

    revalidateSiteNav();
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to save the menu item",
    };
  }
}

/**
 * Delete one menu item. Children are re-parented to the deleted item's
 * parent first (no orphaned rows), then the remaining siblings' sortOrder is
 * compacted so it stays contiguous.
 */
export async function deleteNavItem(id: number): Promise<NavActionResult> {
  try {
    const actorUserId = await requireAdmin();
    if (!actorUserId) {
      return { ok: false, error: "Unauthorized — admin session required" };
    }

    const db = getDb();
    const [row] = await db
      .select({ parentId: sysNavigation.parentId, sortOrder: sysNavigation.sortOrder })
      .from(sysNavigation)
      .where(eq(sysNavigation.id, id))
      .limit(1);
    if (!row) return { ok: false, error: "Menu item not found" };

    await db
      .update(sysNavigation)
      .set({ parentId: row.parentId })
      .where(eq(sysNavigation.parentId, id));
    await db.delete(sysNavigation).where(eq(sysNavigation.id, id));

    // Compact sortOrder of the siblings that were below the deleted item.
    const siblings = await db
      .select({ id: sysNavigation.id, sortOrder: sysNavigation.sortOrder })
      .from(sysNavigation)
      .where(
        row.parentId != null
          ? eq(sysNavigation.parentId, row.parentId)
          : isNull(sysNavigation.parentId),
      )
      .orderBy(sysNavigation.sortOrder);
    for (const [index, sibling] of siblings.entries()) {
      if (sibling.sortOrder !== index + 1) {
        await db
          .update(sysNavigation)
          .set({ sortOrder: index + 1 })
          .where(eq(sysNavigation.id, sibling.id));
      }
    }

    await logAuditEvent({
      module: "NAVIGATION",
      action: "DELETE",
      entityId: String(id),
      actorUserId,
    });
    revalidateSiteNav();
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Failed to delete the item",
    };
  }
}

/**
 * Move an item one position up/down among its siblings (swap sortOrder with
 * the neighbouring row). Direction is "up" (lower sortOrder) or "down".
 */
export async function moveNavItem(
  id: number,
  direction: "up" | "down",
): Promise<NavActionResult> {
  try {
    const actorUserId = await requireAdmin();
    if (!actorUserId) {
      return { ok: false, error: "Unauthorized — admin session required" };
    }

    const db = getDb();
    const [row] = await db
      .select({ id: sysNavigation.id, parentId: sysNavigation.parentId, sortOrder: sysNavigation.sortOrder })
      .from(sysNavigation)
      .where(eq(sysNavigation.id, id))
      .limit(1);
    if (!row) return { ok: false, error: "Menu item not found" };

    const parentFilter =
      row.parentId != null
        ? eq(sysNavigation.parentId, row.parentId)
        : isNull(sysNavigation.parentId);
    const [neighbour] = await db
      .select({ id: sysNavigation.id, sortOrder: sysNavigation.sortOrder })
      .from(sysNavigation)
      .where(
        and(
          parentFilter,
          direction === "up"
            ? sql`${sysNavigation.sortOrder} < ${row.sortOrder}`
            : sql`${sysNavigation.sortOrder} > ${row.sortOrder}`,
        ),
      )
      .orderBy(
        direction === "up"
          ? desc(sysNavigation.sortOrder)
          : asc(sysNavigation.sortOrder),
      )
      .limit(1);
    if (!neighbour) return { ok: false, error: "Already at the edge" };

    await db
      .update(sysNavigation)
      .set({ sortOrder: neighbour.sortOrder })
      .where(eq(sysNavigation.id, row.id));
    await db
      .update(sysNavigation)
      .set({ sortOrder: row.sortOrder })
      .where(eq(sysNavigation.id, neighbour.id));

    await logAuditEvent({
      module: "NAVIGATION",
      action: "UPDATE",
      entityId: String(id),
      actorUserId,
      metadata: { reorder: direction },
    });
    revalidateSiteNav();
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Failed to reorder the item",
    };
  }
}
