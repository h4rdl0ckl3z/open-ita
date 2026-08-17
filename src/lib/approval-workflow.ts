/**
 * OpenITA — e-approval workflow core (`refactorCode/schema.md` §4).
 *
 * Pure, DB-parameterized implementation of the workflow so it stays
 * trivially testable (same philosophy as `auth-permissions.ts`): every
 * function takes the drizzle instance, an `ApprovalActor` (id + role) and
 * the action parameters, and returns an `ApprovalActionResult`. The server
 * actions in `src/app/actions/approval.ts` are thin wrappers that resolve
 * the actor from the session and call these.
 *
 * Document lifecycle: `draft → pending → approved | rejected | canceled`.
 * Steps are approved/rejected **in order** — only the step at
 * `approval_documents.current_step_order` may be acted on, and the acting
 * user's role must match the template step's `approverRoleId` (`superAdmin`
 * bypasses the role binding). Every mutation writes the unified
 * `sys_audit_logs` trail (module `E_APPROVAL`) **and** the workflow event
 * log `approval_audit_logs` in the same transaction as the status change,
 * so the trail can never drift from the data.
 */
import { and, eq } from "drizzle-orm";

import { getDb } from "@/db";
import {
  approvalAuditLogs,
  approvalDocuments,
  approvalSteps,
  approvalTemplateSteps,
  approvalTemplates,
  sysAuditLogs,
  type ApprovalAttachment,
  type ApprovalDocumentRow,
  type ApprovalStatus,
  type DocumentCategory,
  type SarabanMetadata,
  type StepStatus,
} from "@/db/schema/approval";
import { can } from "@/lib/auth-permissions";
import type { LocalizedText } from "@/types/open-ita";

/** The acting user — id + role (resolved from the session by the actions). */
export interface ApprovalActor {
  id: string;
  role: string | null;
}

export type ApprovalActionResult =
  | { ok: true; status: ApprovalStatus; stepStatus?: StepStatus }
  | { ok: false; error: string };

/** Roles that bypass the step-level `approverRoleId` binding. */
const GLOBAL_APPROVER_ROLES = new Set(["superAdmin"]);

/** Legal one-step transitions for `setApprovalStatus`. */
const LEGAL_TRANSITIONS: Record<ApprovalStatus, ApprovalStatus[]> = {
  draft: ["pending", "canceled"],
  pending: ["canceled"],
  approved: [],
  rejected: ["draft"],
  canceled: [],
};

type Db = ReturnType<typeof getDb>;

function permissionError(permission: string[]): ApprovalActionResult {
  return {
    ok: false,
    error: `Your role does not have permission to ${permission.join(" / ")} approval documents`,
  };
}

/** Loads a document with its template-step role binding for the given step. */
async function loadStepContext(
  db: Db,
  documentId: number,
  stepOrder: number,
): Promise<
  | {
      doc: ApprovalDocumentRow;
      step: typeof approvalSteps.$inferSelect;
      approverRoleId: string | null;
    }
  | { error: string }
> {
  const [docs, steps] = await Promise.all([
    db
      .select()
      .from(approvalDocuments)
      .where(eq(approvalDocuments.id, documentId))
      .limit(1),
    db
      .select()
      .from(approvalSteps)
      .where(
        and(
          eq(approvalSteps.documentId, documentId),
          eq(approvalSteps.stepOrder, stepOrder),
        ),
      )
      .limit(1),
  ]);
  const current = docs[0];
  if (!current) return { error: `Approval document "${documentId}" not found` };
  const step = steps[0];
  if (!step) return { error: `Step ${stepOrder} does not exist on this document` };

  // Resolve the step's role binding from the template definition.
  let approverRoleId: string | null = null;
  if (current.templateId !== null) {
    const [templateStep] = await db
      .select({ approverRoleId: approvalTemplateSteps.approverRoleId })
      .from(approvalTemplateSteps)
      .where(
        and(
          eq(approvalTemplateSteps.templateId, current.templateId),
          eq(approvalTemplateSteps.stepOrder, stepOrder),
        ),
      )
      .limit(1);
    approverRoleId = templateStep?.approverRoleId ?? null;
  }
  return { doc: current, step, approverRoleId };
}

/**
 * Create a new draft document from a template (document_number unique).
 * Requires `approval:create`. Steps are materialized on submit.
 */
export async function createApprovalDocument(
  db: Db,
  actor: ApprovalActor,
  params: {
    documentNumber: string;
    title: LocalizedText;
    description?: LocalizedText;
    templateCode: string;
    /** internal_approval | official_letter | circular_letter. */
    documentCategory?: DocumentCategory;
    /** e-Saraban / e-CMS 2.0 exchange metadata. */
    sarabanMetadata?: SarabanMetadata | null;
    attachments?: ApprovalAttachment[];
  },
): Promise<ApprovalActionResult> {
  if (!can(actor.role, { approval: ["create"] })) {
    return permissionError(["create"]);
  }

  const documentNumber = params.documentNumber?.trim();
  if (!documentNumber) {
    return { ok: false, error: "documentNumber is required" };
  }
  if (!params.title?.th) {
    return { ok: false, error: "A Thai title is required" };
  }

  const [template] = await db
    .select({ id: approvalTemplates.id, isActive: approvalTemplates.isActive })
    .from(approvalTemplates)
    .where(eq(approvalTemplates.code, params.templateCode))
    .limit(1);
  if (!template) {
    return { ok: false, error: `Template "${params.templateCode}" not found` };
  }
  if (!template.isActive) {
    return { ok: false, error: `Template "${params.templateCode}" is inactive` };
  }

  try {
    await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(approvalDocuments)
        .values({
          documentNumber,
          templateId: template.id,
          requesterId: actor.id,
          title: params.title,
          description: params.description,
          status: "draft",
          documentCategory: params.documentCategory ?? "internal_approval",
          sarabanMetadata: params.sarabanMetadata ?? null,
          attachments: params.attachments ?? [],
        })
        .returning({ id: approvalDocuments.id });
      await tx.insert(sysAuditLogs).values({
        module: "E_APPROVAL",
        action: "CREATE",
        entityId: documentNumber,
        actorUserId: actor.id,
        metadata: { documentId: created?.id },
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes("duplicate")) {
      return {
        ok: false,
        error: `Document number "${documentNumber}" already exists`,
      };
    }
    throw error;
  }

  return { ok: true, status: "draft" };
}

/**
 * Submit a draft: `draft → pending`, materialize the template steps and stamp
 * `submittedAt`. Requires `approval:submit`.
 */
export async function submitApprovalDocument(
  db: Db,
  actor: ApprovalActor,
  documentId: number,
): Promise<ApprovalActionResult> {
  if (!can(actor.role, { approval: ["submit"] })) {
    return permissionError(["submit"]);
  }

  const [doc] = await db
    .select()
    .from(approvalDocuments)
    .where(eq(approvalDocuments.id, documentId))
    .limit(1);
  if (!doc) {
    return { ok: false, error: `Approval document "${documentId}" not found` };
  }
  if (doc.status !== "draft") {
    return {
      ok: false,
      error: `Only drafts can be submitted (current status: ${doc.status})`,
    };
  }
  if (doc.templateId === null) {
    return { ok: false, error: "This document has no template to derive steps from" };
  }

  // Materialize the template's steps for this document (idempotent).
  const templateSteps = await db
    .select()
    .from(approvalTemplateSteps)
    .where(eq(approvalTemplateSteps.templateId, doc.templateId))
    .orderBy(approvalTemplateSteps.stepOrder);

  await db.transaction(async (tx) => {
    await tx
      .update(approvalDocuments)
      .set({ status: "pending", submittedAt: new Date() })
      .where(eq(approvalDocuments.id, documentId));

    if (templateSteps.length > 0) {
      await tx
        .insert(approvalSteps)
        .values(
          templateSteps.map((step) => ({
            documentId,
            stepOrder: step.stepOrder,
            stepName: step.stepName,
            approverUserId: actor.id,
            status: "pending" as const,
          })),
        )
        .onConflictDoNothing({
          target: [approvalSteps.documentId, approvalSteps.stepOrder],
        });
    }

    await tx.insert(sysAuditLogs).values({
      module: "E_APPROVAL",
      action: "SUBMIT",
      entityId: doc.documentNumber,
      actorUserId: actor.id,
      metadata: { documentId },
    });
    await tx.insert(approvalAuditLogs).values({
      documentId,
      actorUserId: actor.id,
      action: "SUBMITTED",
      comment: "Document submitted for approval",
    });
  });

  return { ok: true, status: "pending" };
}

/**
 * Approve the current step: step `pending → approved`, then advance
 * `current_step_order`; approving the last step completes the document
 * (`approved` + `completedAt`). Requires `approval:approve` and — unless
 * `superAdmin` — the acting role must match the template step's
 * `approverRoleId`.
 */
export async function approveApprovalStep(
  db: Db,
  actor: ApprovalActor,
  documentId: number,
  stepOrder: number,
  signature?: {
    remarks?: string;
    signatureUrl?: string;
    digitalSignatureHash?: string;
  },
): Promise<ApprovalActionResult> {
  if (!can(actor.role, { approval: ["approve"] })) {
    return permissionError(["approve"]);
  }

  const ctx = await loadStepContext(db, documentId, stepOrder);
  if ("error" in ctx) return { ok: false, error: ctx.error };
  const { doc, step, approverRoleId } = ctx;

  if (doc.status !== "pending") {
    return {
      ok: false,
      error: `Only pending documents can be approved (current status: ${doc.status})`,
    };
  }
  if (doc.currentStepOrder !== stepOrder) {
    return {
      ok: false,
      error: `Step ${stepOrder} is not the current step (current: ${doc.currentStepOrder})`,
    };
  }
  if (step.status !== "pending") {
    return {
      ok: false,
      error: `Step ${stepOrder} is already ${step.status}`,
    };
  }
  if (
    approverRoleId &&
    actor.role !== approverRoleId &&
    !GLOBAL_APPROVER_ROLES.has(actor.role ?? "")
  ) {
    return {
      ok: false,
      error: `Step ${stepOrder} must be approved by role "${approverRoleId}" (your role: ${actor.role ?? "none"})`,
    };
  }

  const isLastStep = await db
    .select({ id: approvalSteps.id })
    .from(approvalSteps)
    .where(
      and(
        eq(approvalSteps.documentId, documentId),
        eq(approvalSteps.stepOrder, stepOrder + 1),
      ),
    )
    .limit(1);
  const completesDocument = isLastStep.length === 0;

  await db.transaction(async (tx) => {
    await tx
      .update(approvalSteps)
      .set({
        status: "approved",
        actionTakenAt: new Date(),
        remarks: signature?.remarks ?? undefined,
        signatureUrl: signature?.signatureUrl ?? undefined,
        digitalSignatureHash: signature?.digitalSignatureHash ?? undefined,
      })
      .where(
        and(
          eq(approvalSteps.documentId, documentId),
          eq(approvalSteps.stepOrder, stepOrder),
        ),
      );
    if (completesDocument) {
      await tx
        .update(approvalDocuments)
        .set({ status: "approved", completedAt: new Date() })
        .where(eq(approvalDocuments.id, documentId));
    } else {
      await tx
        .update(approvalDocuments)
        .set({ currentStepOrder: stepOrder + 1 })
        .where(eq(approvalDocuments.id, documentId));
    }
    await tx.insert(sysAuditLogs).values({
      module: "E_APPROVAL",
      action: "APPROVE",
      entityId: doc.documentNumber,
      actorUserId: actor.id,
      metadata: {
        documentId,
        stepOrder,
        completesDocument,
        hasDigitalSignature: !!signature?.digitalSignatureHash,
      },
    });
    await tx.insert(approvalAuditLogs).values({
      documentId,
      actorUserId: actor.id,
      action: "APPROVED",
      comment: completesDocument
        ? `Final step ${stepOrder} approved — document completed`
        : `Step ${stepOrder} approved`,
      metadata: {
        stepOrder,
        completesDocument,
        hasDigitalSignature: !!signature?.digitalSignatureHash,
      },
    });
  });

  return {
    ok: true,
    status: completesDocument ? "approved" : "pending",
    stepStatus: "approved",
  };
}

/**
 * Reject the current step: step `pending → rejected`, document
 * `pending → rejected` (a reason is recorded on the step and in the audit).
 * Requires `approval:reject` + step role binding (as approve).
 */
export async function rejectApprovalStep(
  db: Db,
  actor: ApprovalActor,
  documentId: number,
  stepOrder: number,
  reason: string,
): Promise<ApprovalActionResult> {
  if (!can(actor.role, { approval: ["reject"] })) {
    return permissionError(["reject"]);
  }

  const ctx = await loadStepContext(db, documentId, stepOrder);
  if ("error" in ctx) return { ok: false, error: ctx.error };
  const { doc, step, approverRoleId } = ctx;

  const trimmedReason = reason?.trim();
  if (!trimmedReason) {
    return { ok: false, error: "A rejection reason is required" };
  }
  if (doc.status !== "pending") {
    return {
      ok: false,
      error: `Only pending documents can be rejected (current status: ${doc.status})`,
    };
  }
  if (doc.currentStepOrder !== stepOrder) {
    return {
      ok: false,
      error: `Step ${stepOrder} is not the current step (current: ${doc.currentStepOrder})`,
    };
  }
  if (step.status !== "pending") {
    return {
      ok: false,
      error: `Step ${stepOrder} is already ${step.status}`,
    };
  }
  if (
    approverRoleId &&
    actor.role !== approverRoleId &&
    !GLOBAL_APPROVER_ROLES.has(actor.role ?? "")
  ) {
    return {
      ok: false,
      error: `Step ${stepOrder} must be acted on by role "${approverRoleId}" (your role: ${actor.role ?? "none"})`,
    };
  }

  await db.transaction(async (tx) => {
    await tx
      .update(approvalSteps)
      .set({
        status: "rejected",
        remarks: trimmedReason,
        actionTakenAt: new Date(),
      })
      .where(
        and(
          eq(approvalSteps.documentId, documentId),
          eq(approvalSteps.stepOrder, stepOrder),
        ),
      );
    await tx
      .update(approvalDocuments)
      .set({ status: "rejected" })
      .where(eq(approvalDocuments.id, documentId));
    await tx.insert(sysAuditLogs).values({
      module: "E_APPROVAL",
      action: "REJECT",
      entityId: doc.documentNumber,
      actorUserId: actor.id,
      metadata: { documentId, stepOrder, reason: trimmedReason },
    });
    await tx.insert(approvalAuditLogs).values({
      documentId,
      actorUserId: actor.id,
      action: "REJECTED",
      comment: `Step ${stepOrder} rejected: ${trimmedReason}`,
    });
  });

  return { ok: true, status: "rejected", stepStatus: "rejected" };
}

/**
 * Generic legal status change (draft/pending → canceled, rejected → draft).
 * Submission (`draft → pending`) goes through `submitApprovalDocument` so the
 * steps are materialized; approval transitions go through the step actions.
 */
export async function setApprovalStatus(
  db: Db,
  actor: ApprovalActor,
  documentId: number,
  status: ApprovalStatus,
): Promise<ApprovalActionResult> {
  if (!can(actor.role, { approval: ["update", "cancel"] })) {
    return permissionError(["update", "cancel"]);
  }

  const [doc] = await db
    .select()
    .from(approvalDocuments)
    .where(eq(approvalDocuments.id, documentId))
    .limit(1);
  if (!doc) {
    return { ok: false, error: `Approval document "${documentId}" not found` };
  }
  if (!LEGAL_TRANSITIONS[doc.status].includes(status)) {
    return {
      ok: false,
      error: `Illegal transition ${doc.status} → ${status} (allowed: ${LEGAL_TRANSITIONS[doc.status].join(", ") || "none"})`,
    };
  }

  await db.transaction(async (tx) => {
    await tx
      .update(approvalDocuments)
      .set({ status })
      .where(eq(approvalDocuments.id, documentId));
    await tx.insert(sysAuditLogs).values({
      module: "E_APPROVAL",
      action: "UPDATE",
      entityId: doc.documentNumber,
      actorUserId: actor.id,
      metadata: { documentId, from: doc.status, to: status },
    });
    if (status === "canceled") {
      await tx.insert(approvalAuditLogs).values({
        documentId,
        actorUserId: actor.id,
        action: "CANCELED",
        comment: `Document canceled (was ${doc.status})`,
      });
    }
  });

  return { ok: true, status };
}
