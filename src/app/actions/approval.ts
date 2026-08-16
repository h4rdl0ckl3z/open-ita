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

import { getDb } from "@/db";
import { auth } from "@/lib/auth";
import {
  createApprovalDocument as createApprovalDocumentCore,
  submitApprovalDocument as submitApprovalDocumentCore,
  approveApprovalStep as approveApprovalStepCore,
  rejectApprovalStep as rejectApprovalStepCore,
  setApprovalStatus as setApprovalStatusCore,
  type ApprovalActionResult,
} from "@/lib/approval-workflow";
import type { ApprovalStatus } from "@/db/schema/approval";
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
 */
export async function createApprovalDocument(params: {
  documentNumber: string;
  title: LocalizedText;
  description?: LocalizedText;
  templateCode: string;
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
 */
export async function approveApprovalStep(
  documentId: number,
  stepOrder: number,
): Promise<ApprovalActionResult> {
  return run((actor) =>
    approveApprovalStepCore(getDb(), actor, documentId, stepOrder),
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
