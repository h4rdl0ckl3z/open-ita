"use server";

/**
 * ITA score-history inline edits (`/admin/ita-score-history`).
 *
 * `updateItaYearProgress()` patches the stored progress columns
 * (`score` / `status`) of an existing `ita_year` disclosure record directly
 * from the score matrix — no need to open the per-year editor for a quick
 * correction. Admin-guarded and audit-logged in the same transaction as the
 * change (module `ITA`, action `UPDATE`, entity `O{n}/{year}`), matching the
 * policy of `saveItaYearDocument` in `ita-document.ts`.
 */
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { and, eq } from "drizzle-orm";

import { getDb } from "@/db";
import { itaYear } from "@/db/schema/ita";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";
import { logAuditEvent } from "@/lib/audit";

export type ItaProgressActionResult =
  | { ok: true }
  | { ok: false; error: string };

const STATUSES = ["published", "preparing", "pending"] as const;

/** Patch the score/status of one `ita_year` disclosure record. */
export async function updateItaYearProgress(params: {
  itaCode: string;
  year: number;
  /** 0–100 completeness score, or null to clear it back to derived. */
  score?: number | null;
  /** Disclosure readiness, or null to clear it back to derived. */
  status?: (typeof STATUSES)[number] | null;
}): Promise<ItaProgressActionResult> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    const user = session?.user;
    if (!user || !isAdminRole(user.role)) {
      return { ok: false, error: "Unauthorized — admin session required" };
    }

    const { itaCode, year, score, status } = params;
    const normalizedCode = itaCode.trim().toUpperCase();
    if (score !== undefined && score !== null) {
      const value = Number(score);
      if (!Number.isFinite(value) || value < 0 || value > 100) {
        return { ok: false, error: "Score must be a number between 0 and 100" };
      }
    }
    if (status !== undefined && status !== null && !STATUSES.includes(status)) {
      return { ok: false, error: `Unknown status "${status}"` };
    }

    const db = getDb();
    const [row] = await db
      .select({ id: itaYear.id, score: itaYear.score, status: itaYear.status })
      .from(itaYear)
      .where(and(eq(itaYear.itaCode, normalizedCode), eq(itaYear.year, year)))
      .limit(1);
    if (!row) {
      return {
        ok: false,
        error: `No disclosure record for ${normalizedCode}/${year}`,
      };
    }

    const oldValues: Record<string, unknown> = {};
    const newValues: Record<string, unknown> = {};
    const patch: {
      score?: number | null;
      status?: (typeof STATUSES)[number] | null;
    } = {};
    if (score !== undefined) {
      oldValues.score = row.score;
      newValues.score = score;
      patch.score = score;
    }
    if (status !== undefined) {
      oldValues.status = row.status;
      newValues.status = status;
      patch.status = status;
    }

    await db
      .update(itaYear)
      .set(patch)
      .where(eq(itaYear.id, row.id));

    await logAuditEvent({
      module: "ITA",
      action: "UPDATE",
      entityId: `${normalizedCode}/${year}`,
      actorUserId: user.id,
      oldValues,
      newValues,
    });

    revalidatePath("/[lang]/admin/ita-score-history", "page");
    return { ok: true };
  } catch (error) {
    console.error("updateItaYearProgress failed:", error);
    return { ok: false, error: "Failed to update score/status" };
  }
}
