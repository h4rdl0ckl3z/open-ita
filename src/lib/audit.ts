/**
 * OpenITA — Audit logging helper (`refactorCode/schema.md` §5).
 *
 * schema.md defines a `logAuditEvent()` service on its unified audit table;
 * this module fulfils that contract on the real `governance.auditLogs`
 * table. The legacy `oldValues`/`newValues` change-tracking of schema.md is
 * folded into the `details` column as a JSON summary (the table's columns
 * are `action` / `details` / `ip_address` / `user_agent` / `user_id` /
 * `department_id` / `document_id` — see `src/db/schema/governance.ts`).
 *
 * Intentionally a single INSERT (no transaction): callers that mutate data
 * and record history together (e.g. `src/app/actions/ita-document.ts`) keep
 * their transactional write for atomicity — this helper is for standalone
 * audit events.
 */
import { auditLogs } from "@/db/schema/governance";
import { getDb } from "@/db";

export type AuditModule = "E_APPROVAL" | "ITA" | "DYNAMIC_PAGE" | "NAVIGATION";

export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "APPROVE"
  | "REJECT"
  | "SUBMIT";

export interface LogAuditEventParams {
  /** Feature module the event belongs to (schema.md §5 taxonomy). */
  module: AuditModule;
  /** What happened (schema.md §5 taxonomy). */
  action: AuditAction;
  /** Human-readable summary stored in the `details` column. */
  details?: string;
  /** User who executed the action (maps to `audit_logs.user_id`). */
  actorUserId?: string;
  /** Owning division of the actor (maps to `audit_logs.department_id`). */
  departmentId?: string;
  /** Affected document id, e.g. "doc-14" (maps to `audit_logs.document_id`). */
  documentId?: string;
  /** Request security context. */
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Records a single audit-trail entry. `module` + `action` are surfaced in
 * the `action` column (`"ITA:APPROVE"`, `"NAVIGATION:UPDATE"`, …) so the
 * log stays queryable while keeping schema.md's taxonomy.
 */
export async function logAuditEvent(params: LogAuditEventParams): Promise<void> {
  const action = `${params.module}:${params.action}`;
  const details = params.details ?? null;

  await getDb().insert(auditLogs).values({
    action,
    details,
    ipAddress: params.ipAddress ?? null,
    userAgent: params.userAgent ?? null,
    userId: params.actorUserId ?? null,
    departmentId: params.departmentId ?? null,
    documentId: params.documentId ?? null,
  });
}
