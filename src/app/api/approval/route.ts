import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import {
  approvalAuditLogs,
  approvalDocuments,
  approvalSteps,
} from "@/db/schema/approval";
import { buildSarabanPayload } from "@/lib/e-cms";
import { ITA_CORS_HEADERS } from "@/lib/ita-api";

export const runtime = "nodejs";

/** Approval state changes when steps are acted on — cache briefly only. */
const APPROVAL_CACHE_CONTROL =
  "public, max-age=60, stale-while-revalidate=300";

/**
 * `GET /api/approval?documentNumber=<เลขที่หนังสือ>`
 *
 * Public OIT status-verification endpoint — lets external agencies (and the
 * ITAS evaluation portal) verify an approval document by its document
 * number: current status, full step timeline with each approver's digital
 * signature hash, and the audit history. This is the machine-readable
 * evidence trail behind an OIT certification (`docs/e-sarabun.md` §2).
 *
 * - CORS `*` + a short `Cache-Control` (approval state changes when steps
 *   are acted on, so cache 60s instead of the ITA disclosure's hour).
 * - `200` — `{ document: {...}, steps: [...], timeline: [...], payload }`
 *   (`payload` is the same e-CMS 2.0 JSON exchanged with the destination
 *   agency, so the number an agency holds can be checked against what was
 *   actually sent).
 * - `400` — missing / malformed `documentNumber`
 * - `404` — no document with that number
 * - `500` — database failure
 */
export async function GET(request: Request) {
  try {
    const documentNumber = new URL(request.url).searchParams.get(
      "documentNumber",
    );
    if (!documentNumber || !documentNumber.trim()) {
      return approvalResponse(
        { error: "Missing documentNumber query parameter" },
        { status: 400 },
      );
    }

    const db = getDb();
    const [document] = await db
      .select()
      .from(approvalDocuments)
      .where(eq(approvalDocuments.documentNumber, documentNumber.trim()))
      .limit(1);
    if (!document) {
      return approvalResponse(
        { error: "Document not found — check the document number" },
        { status: 404 },
      );
    }

    const steps = await db
      .select()
      .from(approvalSteps)
      .where(eq(approvalSteps.documentId, document.id))
      .orderBy(approvalSteps.stepOrder);

    const auditLogs = await db
      .select()
      .from(approvalAuditLogs)
      .where(eq(approvalAuditLogs.documentId, document.id))
      .orderBy(approvalAuditLogs.createdAt);

    const payload = buildSarabanPayload(document, steps, auditLogs);

    return approvalResponse({
      documentNumber: document.documentNumber,
      title: document.title,
      status: document.status,
      category: document.documentCategory,
      steps: steps.map((s) => ({
        stepOrder: s.stepOrder,
        stepName: s.stepName,
        status: s.status,
        actionTakenAt: s.actionTakenAt?.toISOString() ?? null,
        digitalSignatureHash: s.digitalSignatureHash ?? null,
      })),
      timeline: auditLogs.map((l) => ({
        action: l.action,
        comment: l.comment ?? null,
        createdAt: l.createdAt.toISOString(),
      })),
      payload,
    });
  } catch (error) {
    console.error("GET /api/approval error:", error);
    return approvalResponse(
      { error: "Failed to fetch approval document" },
      { status: 500 },
    );
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      ...ITA_CORS_HEADERS,
      "Access-Control-Max-Age": "86400",
    },
  });
}

function approvalResponse(body: unknown, init?: { status?: number }) {
  return Response.json(body, {
    status: init?.status ?? 200,
    headers: {
      ...ITA_CORS_HEADERS,
      "Cache-Control": APPROVAL_CACHE_CONTROL,
    },
  });
}
