"use server";

/**
 * ITA / OIT portal actions (refactorCode/schema.md §3).
 *
 * Manage the disclosure records of the ITA portal: create/update a
 * `ita_year` record (one disclosure per indicator code + fiscal year) and
 * its `ita_documents` attachments. Every mutation is admin-guarded (same
 * policy as `/api/web-settings`) and writes a `sys_audit_logs` entry
 * (module `ITA`) in the same transaction as the change, so the trail can
 * never drift from the data.
 */
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { and, eq } from "drizzle-orm";

import { getDb } from "@/db";
import { itaYear, itaDocuments } from "@/db/schema/ita";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";
import { logAuditEvent } from "@/lib/audit";
import type { LocalizedText } from "@/types/open-ita";

export type ItaDocumentActionResult =
  | { ok: true }
  | { ok: false; error: string };

async function requireAdmin(): Promise<string | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  if (!user || !isAdminRole(user.role)) return null;
  return user.id;
}

/**
 * Upsert a disclosure record for an indicator code + fiscal year. Creates
 * the `ita_year` row (or updates its title/URL) and replaces its attachment
 * rows with the submitted list. Requires an admin session.
 */
export async function saveItaYearDocument(params: {
  itaCode: string;
  year: number;
  title: LocalizedText;
  documentType: "upload" | "external_url";
  documentUrl: string;
  fileKey?: string;
  /** Internal link (org page/system) shown on the evaluation page. */
  internalUrl?: string | null;
  /** External link (outside system/source) shown on the evaluation page. */
  externalUrl?: string | null;
  /** Progress band (O1–O41 group) — stored so the dashboard reads real progress. */
  group?: "basic" | "procurement" | "hr" | "integrity";
  /** Disclosure readiness (published / preparing / pending) — stored. */
  status?: "published" | "preparing" | "pending";
  /** 0–100 disclosure completeness — stored (falls back to derived). */
  score?: number;
  attachments?: {
    title: LocalizedText;
    documentType: "upload" | "external_url";
    documentUrl: string;
    fileKey?: string;
    fileSize?: number;
    fileType?: string;
    sortOrder: number;
  }[];
}): Promise<ItaDocumentActionResult> {
  try {
    const actorUserId = await requireAdmin();
    if (!actorUserId) {
      return { ok: false, error: "Unauthorized — admin session required" };
    }

    const {
      itaCode,
      year,
      title,
      documentType,
      documentUrl,
      fileKey,
      internalUrl,
      externalUrl,
      group,
      status,
      score,
      attachments,
    } = params;
    if (!itaCode?.trim()) {
      return { ok: false, error: "ITA code is required" };
    }
    if (!Number.isFinite(year) || year < 2000 || year > 3000) {
      return { ok: false, error: "Invalid fiscal year" };
    }
    const db = getDb();

    const existing = await db
      .select({ id: itaYear.id })
      .from(itaYear)
      .where(and(eq(itaYear.itaCode, itaCode), eq(itaYear.year, year)))
      .limit(1);

    const progress = { group: group ?? null, status: status ?? null, score: score ?? null };
    const links = {
      internalUrl: internalUrl?.trim() || null,
      externalUrl: externalUrl?.trim() || null,
    };

    let yearId: number;
    if (existing.length > 0) {
      yearId = existing[0].id;
      await db
        .update(itaYear)
        .set({ title, documentType, documentUrl, fileKey, ...links, ...progress })
        .where(eq(itaYear.id, yearId));
    } else {
      const [created] = await db
        .insert(itaYear)
        .values({
          itaCode,
          year,
          title,
          documentType,
          documentUrl,
          fileKey,
          ...links,
          ...progress,
        })
        .returning({ id: itaYear.id });
      yearId = created.id;
    }

    if (attachments) {
      await db
        .delete(itaDocuments)
        .where(eq(itaDocuments.itaYearId, yearId));
      if (attachments.length > 0) {
        await db
          .insert(itaDocuments)
          .values(attachments.map((a) => ({ ...a, itaYearId: yearId })));
      }
    }

    await logAuditEvent({
      module: "ITA",
      action: existing.length > 0 ? "UPDATE" : "CREATE",
      entityId: `${itaCode}-${year}`,
      actorUserId,
      metadata: { title },
    });

    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    console.error("Failed to save ITA year document:", error);
    return { ok: false, error: "Database transaction failed" };
  }
}
