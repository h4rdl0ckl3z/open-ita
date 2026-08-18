"use server";

/**
 * OpenITA — Basic E-Services admin actions.
 *
 * CRUD for the `basic_e_services` catalog: list, get, create, update, and
 * delete. Every mutation is admin-guarded and audit-trailed via `sys_audit_logs`
 * (module `E_SERVICE`). The `formSchema` column drives the dynamic application
 * form on `/eservices/apply/[serviceCode]`.
 */
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { and, eq } from "drizzle-orm";

import { getDb } from "@/db";
import { basicEServices } from "@/db/schema/e-service-basic";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";
import { logAuditEvent } from "@/lib/audit";
import type {
  BasicFormSchema,
  BasicEServiceRow,
} from "@/db/schema/e-service-basic";
import type { CitizenManualDetail, LocalizedText } from "@/types/open-ita";

export type BasicEServiceAdminResult =
  | { ok: true; serviceCode: string }
  | { ok: false; error: string };

async function requireAdmin(): Promise<string | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  if (!user || !isAdminRole(user.role)) return null;
  return user.id;
}

/** List all basic e-services for the admin panel. */
export async function listBasicEServices(): Promise<BasicEServiceRow[]> {
  const actorUserId = await requireAdmin();
  if (!actorUserId) return [];
  const db = getDb();
  return db
    .select()
    .from(basicEServices)
    .orderBy(basicEServices.sortOrder);
}

/** Get one basic e-service by serviceCode for the admin editor. */
export async function getBasicEServiceForAdmin(
  serviceCode: string,
): Promise<BasicEServiceRow | undefined> {
  const actorUserId = await requireAdmin();
  if (!actorUserId) return undefined;
  const db = getDb();
  const rows = await db
    .select()
    .from(basicEServices)
    .where(eq(basicEServices.serviceCode, serviceCode))
    .limit(1);
  return rows[0];
}

/**
 * Upsert a basic e-service. Creates when the serviceCode is new; updates
 * in place otherwise. Admin-guarded and audit-trailed.
 */
export async function saveBasicEService(params: {
  serviceCode: string;
  title: LocalizedText;
  category: LocalizedText;
  manualUrl?: string | null;
  manualDetail: CitizenManualDetail;
  formSchema: BasicFormSchema;
  isActive: boolean;
  sortOrder: number;
}): Promise<BasicEServiceAdminResult> {
  try {
    const actorUserId = await requireAdmin();
    if (!actorUserId) {
      return { ok: false, error: "Unauthorized — admin session required" };
    }

    const code = params.serviceCode.trim().toUpperCase();
    if (!code) {
      return { ok: false, error: "Service code is required" };
    }

    const db = getDb();
    const existing = await db
      .select({ id: basicEServices.id })
      .from(basicEServices)
      .where(eq(basicEServices.serviceCode, code))
      .limit(1);

    const values = {
      title: params.title,
      category: params.category,
      manualUrl: params.manualUrl?.trim() || null,
      manualDetail: params.manualDetail,
      formSchema: params.formSchema,
      isActive: params.isActive,
      sortOrder: params.sortOrder,
    };

    if (existing.length > 0) {
      await db
        .update(basicEServices)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(basicEServices.id, existing[0].id));
      await logAuditEvent({
        module: "E_SERVICE",
        action: "UPDATE",
        entityId: code,
        actorUserId,
        metadata: { title: params.title, formSchemaFields: params.formSchema.length },
      });
    } else {
      await db.insert(basicEServices).values({
        serviceCode: code,
        ...values,
      });
      await logAuditEvent({
        module: "E_SERVICE",
        action: "CREATE",
        entityId: code,
        actorUserId,
        metadata: { title: params.title },
      });
    }

    revalidatePath("/", "layout");
    return { ok: true, serviceCode: code };
  } catch (error) {
    console.error("Failed to save basic e-service:", error);
    return { ok: false, error: "Database transaction failed" };
  }
}

/** Delete a basic e-service by serviceCode. Admin-guarded and audit-trailed. */
export async function deleteBasicEService(
  serviceCode: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const actorUserId = await requireAdmin();
    if (!actorUserId) {
      return { ok: false, error: "Unauthorized — admin session required" };
    }

    const db = getDb();
    const [existing] = await db
      .select({ id: basicEServices.id, title: basicEServices.title })
      .from(basicEServices)
      .where(eq(basicEServices.serviceCode, serviceCode))
      .limit(1);
    if (!existing) {
      return { ok: false, error: "Service not found" };
    }

    await db
      .delete(basicEServices)
      .where(eq(basicEServices.id, existing.id));
    await logAuditEvent({
      module: "E_SERVICE",
      action: "DELETE",
      entityId: serviceCode,
      actorUserId,
      metadata: { title: existing.title },
    });

    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    console.error("Failed to delete basic e-service:", error);
    return { ok: false, error: "Database transaction failed" };
  }
}
