/**
 * OpenITA — Audit logging helper (`refactorCode/schema.md` §5).
 *
 * `logAuditEvent()` inserts a compliance-trail row into the unified
 * `sys_audit_logs` table (`src/db/schema/approval.ts`), exactly per
 * schema.md §5: `module` / `action` taxonomy, optional `entityId`, old/new
 * value change-tracking and request security context.
 *
 * Note on the older `audit_logs` table (`src/db/schema/governance.ts`): that
 * trail belongs to the ITA document workflow and is written transactionally
 * by `src/app/actions/ita-document.ts` (atomic with the status change). This
 * helper serves the schema.md unified log for new modules.
 */
import { sysAuditLogs } from "@/db/schema";
import { getDb } from "@/db";

export type AuditModule =
  | "E_APPROVAL"
  | "ITA"
  | "DYNAMIC_PAGE"
  | "NAVIGATION"
  | "THEME"
  | "E_SERVICE"
  | "USER_ADMIN"
  | "ORG_CHART"
  | "MEDIA"
  | "POSTS";

export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "APPROVE"
  | "REJECT"
  | "SUBMIT"
  | "BAN"
  | "UNBAN"
  | "E_CMS_EXPORT"
  | "UPDATE_NOTIFICATION_PREFS";

export interface LogAuditEventParams {
  /** Feature module the event belongs to (schema.md §5 taxonomy). */
  module: AuditModule;
  /** What happened (schema.md §5 taxonomy). */
  action: AuditAction;
  /** ID of the target resource (e.g. document number, page slug). */
  entityId?: string;
  /** User who executed the action. */
  actorUserId: string;
  /** Detailed change tracking — value(s) before the mutation. */
  oldValues?: Record<string, unknown>;
  /** Detailed change tracking — value(s) after the mutation. */
  newValues?: Record<string, unknown>;
  /** Free-form request metadata. */
  metadata?: Record<string, unknown>;
  /** Request security context. */
  ipAddress?: string;
  userAgent?: string;
}

/** Records a single unified audit-trail entry (`sys_audit_logs`). */
export async function logAuditEvent(
  params: LogAuditEventParams,
): Promise<void> {
  await getDb().insert(sysAuditLogs).values({
    module: params.module,
    action: params.action,
    entityId: params.entityId,
    actorUserId: params.actorUserId,
    oldValues: params.oldValues,
    newValues: params.newValues,
    metadata: params.metadata,
    ipAddress: params.ipAddress,
    userAgent: params.userAgent,
  });
}
