"use server";

/**
 * OpenITA — e-approval workflow server actions (`refactorCode/schema.md` §4).
 *
 * Thin wrappers: each action resolves the acting user from the Better Auth
 * session, calls the testable core in `src/lib/approval-workflow.ts`, and
 * revalidates the site on success. The workflow logic (role gates, legal
 * transitions, step ordering, transactional `sys_audit_logs` +
 * `approval_audit_logs` writes) lives in the lib so it can be integration
 * tested against a real database without an HTTP request.
 */
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { and, desc, eq, gte, lte, sql } from "drizzle-orm";

import { getDb } from "@/db";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";
import { logAuditEvent } from "@/lib/audit";
import {
  approvalAuditLogs,
  approvalDocuments,
  approvalSteps,
  approvalTemplateSteps,
  approvalTemplates,
  sysAuditLogs,
  type ApprovalAuditLogRow,
  type ApprovalDocumentRow,
  type ApprovalStepRow,
} from "@/db/schema/approval";
import {
  buildSarabanPayload,
  sendToECms,
  type ECmsDeliveryReceipt,
  type SarabanPayload,
} from "@/lib/e-cms";
import {
  createApprovalDocument as createApprovalDocumentCore,
  submitApprovalDocument as submitApprovalDocumentCore,
  approveApprovalStep as approveApprovalStepCore,
  rejectApprovalStep as rejectApprovalStepCore,
  setApprovalStatus as setApprovalStatusCore,
  type ApprovalActionResult,
} from "@/lib/approval-workflow";
import type {
  ApprovalAttachment,
  ApprovalStatus,
  DocumentCategory,
  SarabanMetadata,
} from "@/db/schema/approval";
import type { LocalizedText } from "@/types/open-ita";

export type { ApprovalActionResult };

async function getActor(): Promise<{ id: string; role: string | null } | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return null;
  return { id: session.user.id, role: session.user.role ?? null };
}

async function run(
  action: (actor: { id: string; role: string | null }) => Promise<ApprovalActionResult>,
): Promise<ApprovalActionResult> {
  const actor = await getActor();
  if (!actor) return { ok: false, error: "401 — sign in first" };
  const result = await action(actor);
  if (result.ok) revalidatePath("/", "layout");
  return result;
}

/**
 * Create a new draft document from a template (document_number unique).
 * Requires `approval:create`. Steps are materialized on submit.
 *
 * Optional e-Saraban fields: `documentCategory` (internal approval / official
 * letter / circular letter), `sarabanMetadata` (e-CMS 2.0 speed/secrecy /
 * agency codes) and `attachments` (`docs/e-sarabun.md` §1).
 */
/** Admin-only guard — returns the user id or null (401). */
async function requireAdmin(): Promise<string | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  if (!user || !isAdminRole(user.role)) return null;
  return user.id;
}

/** Full document detail with steps + timeline + template, for the admin UI. */
export type ApprovalDocumentDetail = {
  document: ApprovalDocumentRow;
  templateCode: string | null;
  steps: ApprovalStepRow[];
  auditLogs: ApprovalAuditLogRow[];
};

/** List approval documents (admin) — newest first, with template code. */
export async function listApprovalDocuments(): Promise<
  Array<ApprovalDocumentRow & { templateCode: string | null }>
> {
  const actorUserId = await requireAdmin();
  if (!actorUserId) return [];

  const db = getDb();
  const rows = await db
    .select({
      doc: approvalDocuments,
      templateCode: approvalTemplates.code,
    })
    .from(approvalDocuments)
    .leftJoin(
      approvalTemplates,
      eq(approvalDocuments.templateId, approvalTemplates.id),
    )
    .orderBy(desc(approvalDocuments.createdAt));
  return rows.map((r) => ({ ...r.doc, templateCode: r.templateCode ?? null }));
}

/** Load one document + its steps + audit timeline (admin detail view). */
export async function getApprovalDocumentDetail(
  documentId: number,
): Promise<ApprovalDocumentDetail | null> {
  const actorUserId = await requireAdmin();
  if (!actorUserId) return null;

  const db = getDb();
  const [document] = await db
    .select()
    .from(approvalDocuments)
    .where(eq(approvalDocuments.id, documentId))
    .limit(1);
  if (!document) return null;

  const template =
    document.templateId == null
      ? null
      : await db
          .select({ code: approvalTemplates.code })
          .from(approvalTemplates)
          .where(eq(approvalTemplates.id, document.templateId))
          .limit(1);

  const steps = await db
    .select()
    .from(approvalSteps)
    .where(eq(approvalSteps.documentId, documentId))
    .orderBy(approvalSteps.stepOrder);

  const auditLogs = await db
    .select()
    .from(approvalAuditLogs)
    .where(eq(approvalAuditLogs.documentId, documentId))
    .orderBy(desc(approvalAuditLogs.createdAt));

  return {
    document,
    templateCode: template?.[0]?.code ?? null,
    steps,
    auditLogs,
  };
}

/**
 * Serialize a document into the e-CMS 2.0 JSON exchange payload
 * (`docs/e-sarabun.md` §2) — document number, category, speed/secrecy
 * classes, agency codes, `ecmsMessageId`, attachments + the verification
 * trail (steps with digital-signature hashes, audit timeline).
 */
export async function exportSarabanDocument(
  documentId: number,
): Promise<{ ok: true; payload: SarabanPayload } | { ok: false; error: string }> {
  const actorUserId = await requireAdmin();
  if (!actorUserId) return { ok: false, error: "401 — admin only" };

  const detail = await getApprovalDocumentDetail(documentId);
  if (!detail) return { ok: false, error: "document not found" };
  return { ok: true, payload: buildSarabanPayload(detail.document, detail.steps, detail.auditLogs) };
}

/**
 * Export + send a document to the destination agency via the e-CMS 2.0
 * adapter (mock by default; real POST when `ECMS_2_ENDPOINT` is set).
 * Writes a `E_APPROVAL` / `E_CMS_EXPORT` audit row on success.
 */
export async function sendApprovalToECms(
  documentId: number,
): Promise<{ ok: boolean; error?: string; receipt?: ECmsDeliveryReceipt; payload?: SarabanPayload }> {
  const actorUserId = await requireAdmin();
  if (!actorUserId) return { ok: false, error: "401 — admin only" };

  const detail = await getApprovalDocumentDetail(documentId);
  if (!detail) return { ok: false, error: "document not found" };

  const payload = buildSarabanPayload(detail.document, detail.steps, detail.auditLogs);
  const receipt = await sendToECms(payload);
  if (receipt.ok) {
    // Snapshot the document status + speed class at send time so the export
    // history can filter by them from the audit metadata (the document's
    // current state may change later).
    await logAuditEvent({
      module: "E_APPROVAL",
      action: "E_CMS_EXPORT",
      entityId: String(documentId),
      actorUserId,
      metadata: {
        adapter: receipt.adapter,
        messageId: receipt.messageId,
        documentStatus: detail.document.status,
        speedClass: detail.document.sarabanMetadata?.speedClass ?? null,
      },
    });
  }
  return { ok: receipt.ok, error: receipt.error, receipt, payload };
}

/**
 * e-CMS export/send history — every `E_CMS_EXPORT` audit row with its
 * document, joined for the `/admin/approval/history` view.
 */
export type ECmsExportLogRow = {
  id: number;
  createdAt: Date;
  actorUserId: string;
  documentNumber: string | null;
  documentTitle: LocalizedText | null;
  /** From `sys_audit_logs.metadata`: `{ adapter, messageId, error? }`. */
  adapter: string | null;
  messageId: string | null;
  error: string | null;
};

export async function listECmsExportLogs(params?: {
  /** Free-text on document number / title (th or en). */
  q?: string;
  /** `YYYY-MM-DD` — inclusive start of the createdAt range. */
  from?: string;
  /** `YYYY-MM-DD` — inclusive end of the createdAt range. */
  to?: string;
  /** Filter on the document status snapshotted in the audit metadata. */
  status?: string;
  /** Filter on the speed class snapshotted in the audit metadata. */
  speed?: string;
  /** Optional pagination — omit (or pass no page) to return every row. */
  page?: number;
  pageSize?: number;
}): Promise<{
  rows: ECmsExportLogRow[];
  total: number;
  page: number;
  pageSize: number;
}> {
  const actorUserId = await requireAdmin();
  if (!actorUserId) return { rows: [], total: 0, page: 1, pageSize: 0 };

  const db = getDb();
  const conditions = [
    eq(sysAuditLogs.module, "E_APPROVAL"),
    eq(sysAuditLogs.action, "E_CMS_EXPORT"),
  ];
  const search = params?.q?.trim();
  if (search) {
    const like = `%${search}%`;
    conditions.push(
      sql`(${approvalDocuments.documentNumber} ilike ${like} or ${approvalDocuments.title}->>'th' ilike ${like} or ${approvalDocuments.title}->>'en' ilike ${like})`,
    );
  }
  if (params?.from) {
    conditions.push(
      gte(sysAuditLogs.createdAt, new Date(`${params.from}T00:00:00.000`)),
    );
  }
  if (params?.to) {
    conditions.push(
      lte(sysAuditLogs.createdAt, new Date(`${params.to}T23:59:59.999`)),
    );
  }
  if (params?.status) {
    conditions.push(
      sql`${sysAuditLogs.metadata}->>'documentStatus' = ${params.status}`,
    );
  }
  if (params?.speed) {
    conditions.push(
      sql`${sysAuditLogs.metadata}->>'speedClass' = ${params.speed}`,
    );
  }

  const page = Math.max(1, params?.page ?? 1);
  const pageSize = Math.max(1, params?.pageSize ?? 0);
  const paginate = Boolean(params?.page !== undefined);

  const query = db
    .select({
      id: sysAuditLogs.id,
      createdAt: sysAuditLogs.createdAt,
      actorUserId: sysAuditLogs.actorUserId,
      metadata: sysAuditLogs.metadata,
      documentNumber: approvalDocuments.documentNumber,
      documentTitle: approvalDocuments.title,
    })
    .from(sysAuditLogs)
    .leftJoin(
      approvalDocuments,
      // entityId is a numeric-string resource id — cast on the SQL side so
      // null / non-numeric rows simply don't match (left join → null doc).
      sql`${approvalDocuments.id} = ${sysAuditLogs.entityId}::integer`,
    )
    .where(and(...conditions))
    .orderBy(desc(sysAuditLogs.createdAt));

  const rows = paginate
    ? await query.limit(pageSize).offset((page - 1) * pageSize)
    : await query;

  const [countRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(sysAuditLogs)
    .leftJoin(
      approvalDocuments,
      sql`${approvalDocuments.id} = ${sysAuditLogs.entityId}::integer`,
    )
    .where(and(...conditions));

  return {
    rows: rows.map((r) => {
      const meta = (r.metadata ?? {}) as Record<string, unknown>;
      return {
        id: r.id,
        createdAt: r.createdAt,
        actorUserId: r.actorUserId,
        documentNumber: r.documentNumber ?? null,
        documentTitle: r.documentTitle ?? null,
        adapter: typeof meta.adapter === "string" ? meta.adapter : null,
        messageId: typeof meta.messageId === "string" ? meta.messageId : null,
        error: typeof meta.error === "string" ? meta.error : null,
      };
    }),
    total: countRow?.count ?? 0,
    page,
    pageSize,
  };
}

/** Template options for the create form (admin). */
export type ApprovalTemplateOption = {
  id: number;
  code: string;
  name: { th: string; en: string };
  stepCount: number;
};

/** List active templates with step counts for the create-document form. */
export async function listApprovalTemplates(): Promise<ApprovalTemplateOption[]> {
  const actorUserId = await requireAdmin();
  if (!actorUserId) return [];

  const db = getDb();
  const rows = await db
    .select({
      id: approvalTemplates.id,
      code: approvalTemplates.code,
      name: approvalTemplates.name,
      stepCount: approvalTemplateSteps.id,
    })
    .from(approvalTemplates)
    .leftJoin(
      approvalTemplateSteps,
      eq(approvalTemplateSteps.templateId, approvalTemplates.id),
    )
    .where(eq(approvalTemplates.isActive, true));

  const byCode = new Map<string, ApprovalTemplateOption>();
  for (const r of rows) {
    const existing = byCode.get(r.code);
    if (existing) {
      existing.stepCount += 1;
    } else {
      byCode.set(r.code, {
        id: r.id,
        code: r.code,
        name: r.name,
        stepCount: r.stepCount == null ? 0 : 1,
      });
    }
  }
  return [...byCode.values()];
}

export async function createApprovalDocument(params: {
  documentNumber: string;
  title: LocalizedText;
  description?: LocalizedText;
  templateCode: string;
  documentCategory?: DocumentCategory;
  sarabanMetadata?: SarabanMetadata | null;
  attachments?: ApprovalAttachment[];
}): Promise<ApprovalActionResult> {
  return run((actor) => createApprovalDocumentCore(getDb(), actor, params));
}

/**
 * Submit a draft: `draft → pending`, materialize the template steps and stamp
 * `submittedAt`. Requires `approval:submit`.
 */
export async function submitApprovalDocument(
  documentId: number,
): Promise<ApprovalActionResult> {
  return run((actor) => submitApprovalDocumentCore(getDb(), actor, documentId));
}

/**
 * Approve the current step (advances `current_step_order`; the last step
 * completes the document). Requires `approval:approve` and — unless
 * `superAdmin` — the acting role must match the template step's
 * `approverRoleId`.
 *
 * Optional `signature` carries the approver's remarks, the digital signature
 * image (`signatureUrl`) and the PKI certificate hash
 * (`digitalSignatureHash`) — recorded on the step and in both audit logs
 * (`docs/e-sarabun.md` §2, พ.ร.บ. ปฏิบัติราชการทางอิเล็กทรอนิกส์ 2565).
 */
export async function approveApprovalStep(
  documentId: number,
  stepOrder: number,
  signature?: {
    remarks?: string;
    signatureUrl?: string;
    digitalSignatureHash?: string;
  },
): Promise<ApprovalActionResult> {
  return run((actor) =>
    approveApprovalStepCore(getDb(), actor, documentId, stepOrder, signature),
  );
}

/**
 * Reject the current step (document → rejected). Requires `approval:reject`
 * + step role binding (as approve).
 */
export async function rejectApprovalStep(
  documentId: number,
  stepOrder: number,
  reason: string,
): Promise<ApprovalActionResult> {
  return run((actor) =>
    rejectApprovalStepCore(getDb(), actor, documentId, stepOrder, reason),
  );
}

/**
 * Generic legal status change (draft/pending → canceled, rejected → draft).
 * Submission goes through `submitApprovalDocument`; approval transitions
 * through the step actions.
 */
export async function setApprovalStatus(
  documentId: number,
  status: ApprovalStatus,
): Promise<ApprovalActionResult> {
  return run((actor) => setApprovalStatusCore(getDb(), actor, documentId, status));
}
