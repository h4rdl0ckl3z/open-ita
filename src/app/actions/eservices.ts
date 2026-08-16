"use server";

/**
 * OpenITA — e-Services admin actions (`refactorCode/e-services.md` §2).
 *
 * `saveEService()` upserts one `e_services` row by slug — create (new slug)
 * or update (existing slug) — covering every column the editor manages:
 * identity (`slug` / `code` / `category` / `status` / `sortOrder`), the ITA
 * O28 links (`serviceUrl` required / `manualUrl`), the icon key, the
 * localized bodies (title / shortDesc / description / audience / fees /
 * processingTime), the list fields (`prerequisites` / `steps` /
 * `documents`) and the `isActive` toggle ("hide without deleting").
 *
 * Admin-guarded (same policy as `/api/web-settings` and the theme editor)
 * and audit-trailed via `sys_audit_logs` (module `E_SERVICE`).
 */
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import { eServices } from "@/db/schema/content";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";
import { logAuditEvent } from "@/lib/audit";
import type {
  EServiceCategory,
  EServiceStatus,
  EServiceStep,
  LocalizedText,
} from "@/types/open-ita";

export type EServiceActionResult =
  | { ok: true; slug: string }
  | { ok: false; error: string };

async function requireAdmin(): Promise<string | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  if (!user || !isAdminRole(user.role)) return null;
  return user.id;
}

/** Normalize a slug: lowercase, spaces → dashes, strip disallowed chars. */
function normalizeSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\-_]/g, "");
}

/**
 * Upsert one e-service by slug. Creates the row when the slug is new;
 * updates it in place otherwise (audit action `CREATE` / `UPDATE`). The
 * audit module is `E_SERVICE` and every write revalidates the site layout.
 */
export async function saveEService(params: {
  slug: string;
  code?: string;
  icon?: string;
  serviceUrl: string;
  manualUrl?: string;
  isActive: boolean;
  sortOrder: number;
  title: LocalizedText;
  shortDesc: LocalizedText;
  description: LocalizedText;
  category: EServiceCategory;
  status: EServiceStatus;
  audience: LocalizedText;
  fees: LocalizedText;
  processingTime: LocalizedText;
  prerequisites: LocalizedText[];
  steps: EServiceStep[];
  documents: LocalizedText[];
  thaId: boolean;
}): Promise<EServiceActionResult> {
  try {
    const actorUserId = await requireAdmin();
    if (!actorUserId) {
      return { ok: false, error: "Unauthorized — admin session required" };
    }

    const slug = normalizeSlug(params.slug);
    if (!slug) {
      return { ok: false, error: "Slug is required (e.g. tax-payment)" };
    }
    if (!params.serviceUrl.trim()) {
      return { ok: false, error: "serviceUrl is required (ITA O28)" };
    }

    const db = getDb();
    const existing = await db
      .select({ id: eServices.id })
      .from(eServices)
      .where(eq(eServices.slug, slug))
      .limit(1);

    const values = {
      code: params.code?.trim() || null,
      icon: params.icon?.trim() || null,
      serviceUrl: params.serviceUrl.trim(),
      manualUrl: params.manualUrl?.trim() || null,
      isActive: params.isActive,
      sortOrder: params.sortOrder,
      title: params.title,
      shortDesc: params.shortDesc,
      description: params.description,
      category: params.category,
      status: params.status,
      audience: params.audience,
      fees: params.fees,
      processingTime: params.processingTime,
      prerequisites: params.prerequisites,
      steps: params.steps,
      documents: params.documents,
      thaId: params.thaId,
    };

    if (existing.length > 0) {
      await db.update(eServices).set(values).where(eq(eServices.id, existing[0].id));
      await logAuditEvent({
        module: "E_SERVICE",
        action: "UPDATE",
        entityId: slug,
        actorUserId,
        metadata: { title: params.title, isActive: params.isActive },
      });
    } else {
      await db.insert(eServices).values({
        id: `es-${Date.now().toString(36)}`,
        slug,
        ...values,
      });
      await logAuditEvent({
        module: "E_SERVICE",
        action: "CREATE",
        entityId: slug,
        actorUserId,
        metadata: { title: params.title },
      });
    }

    revalidatePath("/", "layout");
    return { ok: true, slug };
  } catch (error) {
    console.error("Failed to save e-service:", error);
    return { ok: false, error: "Database transaction failed" };
  }
}
