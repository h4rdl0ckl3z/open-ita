"use server";

/**
 * ITA document workflow actions (plan: docs/en/ita-indicators-plan.md §7.3).
 *
 * Every action enforces two independent gates before touching the database:
 *
 * 1. **Permission** — the signed-in role must carry the statement for the
 *    action (e.g. `itaDocument: ["approve"]` for approval);
 * 2. **Department scope** — `superAdmin` / `itaCoordinator` may act on any
 *    document; everyone else only on documents of their own division
 *    (`users.department_id === ita_documents.department_id`).
 *
 * Successful mutations write an audit-log entry in the same transaction as
 * the status change, so the trail can never drift from the data.
 */
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import { auth } from "@/lib/auth";
import { can, canActOnDepartment } from "@/lib/auth-permissions";
import { auditLogs } from "@/db/schema/governance";
import { itaDocuments } from "@/db/schema/content";
import { users } from "@/db/schema/auth-schema";
import type { ItaDocumentStatus } from "@/types/open-ita";

export type ItaWorkflowResult =
  | { ok: true; status: ItaDocumentStatus }
  | { ok: false; error: string };

/** Resolved acting user: id + role (session) plus department (DB lookup). */
interface ActingUser {
  id: string;
  role: string | null;
  departmentId: string | null;
}

async function getActingUser(): Promise<ActingUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return null;
  // The session's typed user doesn't carry `departmentId` (only the admin
  // plugin's `role` is added) — read it from the users row.
  const db = getDb();
  const [dbUser] = await db
    .select({ departmentId: users.departmentId })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);
  return {
    id: session.user.id,
    role: session.user.role ?? null,
    departmentId: dbUser?.departmentId ?? null,
  };
}

/**
 * Shared gate: fetch the document and verify permission + department scope
 * for the given statement. Returns the document row on success, or an error
 * result (and no document) when the gate fails.
 */
async function authorize(
  user: ActingUser,
  documentId: string,
  permission: { itaDocument: readonly string[] },
): Promise<
  | { doc: typeof itaDocuments.$inferSelect; error?: undefined }
  | { doc?: undefined; error: string }
> {
  const db = getDb();
  const [doc] = await db
    .select()
    .from(itaDocuments)
    .where(eq(itaDocuments.id, documentId))
    .limit(1);
  if (!doc) return { error: `Document "${documentId}" not found` };

  if (!can(user.role, permission)) {
    return {
      error: `Your role does not have permission to ${permission.itaDocument.join(" / ")} documents`,
    };
  }
  if (!canActOnDepartment(user.role, user.departmentId, doc.departmentId)) {
    return {
      error:
        "Only documents of your own division may be changed — ask your ITA coordinator for cross-division work",
    };
  }
  return { doc };
}

/**
 * Transition the document's status and write the audit entry in one
 * transaction. `change` returns the new status (so callers can also enforce
 * a legal transition) and the human-readable audit details.
 */
async function transition(
  user: ActingUser,
  documentId: string,
  permission: { itaDocument: readonly string[] },
  change: (doc: typeof itaDocuments.$inferSelect) => {
    status: ItaDocumentStatus;
    set?: Partial<typeof itaDocuments.$inferInsert>;
    audit: string;
    action: string;
  },
): Promise<ItaWorkflowResult> {
  const authorized = await authorize(user, documentId, permission);
  if (!authorized.doc) return { ok: false, error: authorized.error };
  const doc = authorized.doc;

  const { status, set, audit, action } = change(doc);
  const db = getDb();
  await db.transaction(async (tx) => {
    await tx
      .update(itaDocuments)
      .set({ status, ...set })
      .where(eq(itaDocuments.id, documentId));
    await tx.insert(auditLogs).values({
      action,
      details: audit,
      userId: user.id,
      departmentId: user.departmentId,
      documentId,
    });
  });

  // The /ita zone pages live under a dynamic `[lang]` segment, so revalidate
  // the root layout to cover both locales (th/en).
  revalidatePath("/", "layout");
  return { ok: true, status };
}

/**
 * Officer → director: submit a draft for review (draft → pending_review).
 * Requires `update` permission and the document must belong to the acting
 * user's own division (unless they're a global role).
 */
export async function requestReviewItaDocument(
  documentId: string,
): Promise<ItaWorkflowResult> {
  const user = await getActingUser();
  if (!user) return { ok: false, error: "401 — sign in first" };
  const authorized = await authorize(user, documentId, {
    itaDocument: ["update"],
  });
  if (!authorized.doc) return { ok: false, error: authorized.error };
  const doc = authorized.doc;
  if (doc.status !== "draft") {
    return {
      ok: false,
      error: `Only drafts can be submitted for review (current status: ${doc.status})`,
    };
  }
  return transition(user, documentId, { itaDocument: ["update"] }, () => ({
    status: "pending_review",
    audit: `Submitted indicator ${doc.itaCode} for review`,
    action: "REQUEST_REVIEW_DOCUMENT",
  }));
}

/**
 * Director / ITA coordinator / super admin: approve a pending document
 * (pending_review → published). Records the approver and timestamp so the
 * approval trail is complete.
 */
export async function approveItaDocument(
  documentId: string,
): Promise<ItaWorkflowResult> {
  const user = await getActingUser();
  if (!user) return { ok: false, error: "401 — sign in first" };
  const authorized = await authorize(user, documentId, {
    itaDocument: ["approve"],
  });
  if (!authorized.doc) return { ok: false, error: authorized.error };
  const doc = authorized.doc;
  if (doc.status !== "pending_review") {
    return {
      ok: false,
      error: `Only documents pending review can be approved (current status: ${doc.status})`,
    };
  }
  return transition(user, documentId, { itaDocument: ["approve"] }, () => ({
    status: "published",
    set: { approvedById: user.id, approvedAt: new Date() },
    audit: `Approved indicator ${doc.itaCode} for publication`,
    action: "APPROVE_DOCUMENT",
  }));
}

/**
 * Director / ITA coordinator / super admin: send a pending document back to
 * the officer (pending_review → rejected) with a reason recorded on the
 * document and in the audit trail.
 */
export async function rejectItaDocument(
  documentId: string,
  reason: string,
): Promise<ItaWorkflowResult> {
  const user = await getActingUser();
  if (!user) return { ok: false, error: "401 — sign in first" };
  const authorized = await authorize(user, documentId, {
    itaDocument: ["approve"],
  });
  if (!authorized.doc) return { ok: false, error: authorized.error };
  const doc = authorized.doc;
  if (doc.status !== "pending_review") {
    return {
      ok: false,
      error: `Only documents pending review can be rejected (current status: ${doc.status})`,
    };
  }
  const trimmedReason = reason?.trim();
  if (!trimmedReason) {
    return { ok: false, error: "A rejection reason is required" };
  }
  return transition(user, documentId, { itaDocument: ["approve"] }, () => ({
    status: "rejected",
    set: { rejectionReason: trimmedReason },
    audit: `Rejected indicator ${doc.itaCode}: ${trimmedReason}`,
    action: "REJECT_DOCUMENT",
  }));
}
