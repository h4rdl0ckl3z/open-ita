/**
 * OpenITA — e-Approval workflow & system audit schema
 * (`refactorCode/schema.md` §4–§5).
 *
 * Backs the internal approval system:
 *
 * - `approval_templates` → `approval_template_steps` — reusable workflow
 *   definitions (a code + ordered steps, each optionally bound to a role or
 *   a specific user);
 * - `approval_documents` → `approval_steps` — live document instances with
 *   per-step execution state (`pending | approved | rejected | skipped`);
 * - `sys_audit_logs` — unified, immutable compliance trail across modules
 *   (`E_APPROVAL`, `ITA`, `DYNAMIC_PAGE`, `NAVIGATION`) with old/new value
 *   tracking and request security context (see `src/lib/audit.ts`);
 * - `approval_audit_logs` — specialized event log per approval document
 *   (SUBMITTED / APPROVED / REJECTED / CANCELED).
 *
 * Convention-following: localized fields are JSONB `$type<…>()` columns;
 * enums are text columns with `$type<…>()` unions (not PG enum types);
 * ids follow `schema.md` (`serial`). All FKs stay within this module, so
 * relations are safe to centralize in `relations.ts`.
 */
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

import type { LocalizedText } from "@/types/open-ita";

/** Document status lifecycle for e-Approval (`schema.md` §0). */
export type ApprovalStatus =
  | "draft"
  | "pending"
  | "approved"
  | "rejected"
  | "canceled";

/** Step status within an e-Approval workflow (`schema.md` §0). */
export type StepStatus = "pending" | "approved" | "rejected" | "skipped";

/**
 * Document kind (`docs/e-sarabun.md` §1) — separates generic internal
 * approval requests from official (ราชการ) correspondence: incoming/outgoing
 * letters and circulars (หนังสือเวียน).
 */
export type DocumentCategory =
  | "internal_approval"
  | "official_letter"
  | "circular_letter";

/**
 * e-Saraban / e-CMS 2.0 integration metadata (`docs/e-sarabun.md` §1) —
 * speed & secrecy classes plus the sender/receiver agency codes and the
 * e-CMS message id for inter-agency correspondence exchange.
 */
export type SarabanMetadata = {
  /** ชั้นความเร็ว */
  speedClass?: "normal" | "urgent" | "very_urgent" | "top_secret";
  /** ชั้นความลับ */
  secretClass?: "normal" | "secret" | "top_secret";
  /** รหัสหน่วยงานผู้ส่ง */
  senderAgencyCode?: string;
  /** รหัสหน่วยงานผู้รับ */
  receiverAgencyCode?: string;
  /** ID สำหรับอ้างอิง e-CMS 2.0 */
  ecmsMessageId?: string;
};

/** An uploaded attachment on an approval document. */
export type ApprovalAttachment = {
  fileName: string;
  fileUrl: string;
  fileSize: number;
  fileKey?: string;
};

/**
 * Workflow approval templates — reusable step sequences keyed by a unique
 * `code`.
 */
export const approvalTemplates = pgTable(
  "approval_templates",
  {
    id: serial("id").primaryKey(),
    code: varchar("code", { length: 50 }).notNull(),
    name: jsonb("name").$type<LocalizedText>().notNull(),
    description: jsonb("description").$type<LocalizedText>(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    codeIdx: uniqueIndex("approval_templates_code_idx").on(table.code),
    activeIdx: index("approval_templates_active_idx").on(table.isActive),
  }),
);

/** Template step sequence definitions (ordered by `stepOrder`). */
export const approvalTemplateSteps = pgTable(
  "approval_template_steps",
  {
    id: serial("id").primaryKey(),
    templateId: integer("template_id")
      .references(() => approvalTemplates.id, { onDelete: "cascade" })
      .notNull(),
    stepOrder: integer("step_order").notNull(),
    stepName: jsonb("step_name").$type<LocalizedText>().notNull(),
    /** Either an approver role or a specific user binds the step. */
    approverRoleId: varchar("approver_role_id", { length: 50 }),
    approverUserId: text("approver_user_id"),
    isRequired: boolean("is_required").default(true).notNull(),
  },
  (table) => ({
    templateStepIdx: index("approval_tmpl_step_order_idx").on(
      table.templateId,
      table.stepOrder,
    ),
  }),
);

/** Active document instances running through an approval template. */
export const approvalDocuments = pgTable(
  "approval_documents",
  {
    id: serial("id").primaryKey(),
    documentNumber: varchar("document_number", { length: 100 }).notNull(),
    /** Internal approval | official letter | circular letter (e-sarabun). */
    documentCategory: varchar("document_category", { length: 50 })
      .$type<DocumentCategory>()
      .default("internal_approval")
      .notNull(),
    templateId: integer("template_id").references(() => approvalTemplates.id, {
      onDelete: "set null",
    }),
    requesterId: text("requester_id").notNull(),
    title: jsonb("title").$type<LocalizedText>().notNull(),
    description: jsonb("description").$type<LocalizedText>(),
    status: varchar("status", { length: 20 })
      .$type<ApprovalStatus>()
      .default("draft")
      .notNull(),
    currentStepOrder: integer("current_step_order").default(1).notNull(),
    /** e-CMS 2.0 / e-Saraban exchange metadata (speed/secrecy/agencies). */
    sarabanMetadata: jsonb("saraban_metadata").$type<SarabanMetadata>(),
    attachments: jsonb("attachments")
      .$type<ApprovalAttachment[]>()
      .default([])
      .notNull(),
    submittedAt: timestamp("submitted_at"),
    completedAt: timestamp("completed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    docNumIdx: uniqueIndex("approval_docs_number_idx").on(table.documentNumber),
    requesterIdx: index("approval_docs_requester_idx").on(table.requesterId),
    statusIdx: index("approval_docs_status_idx").on(table.status),
    categoryIdx: index("approval_docs_category_idx").on(table.documentCategory),
  }),
);

/** Active step execution of an approval document. */
export const approvalSteps = pgTable(
  "approval_steps",
  {
    id: serial("id").primaryKey(),
    documentId: integer("document_id")
      .references(() => approvalDocuments.id, { onDelete: "cascade" })
      .notNull(),
    stepOrder: integer("step_order").notNull(),
    stepName: jsonb("step_name").$type<LocalizedText>().notNull(),
    approverUserId: text("approver_user_id").notNull(),
    status: varchar("status", { length: 20 })
      .$type<StepStatus>()
      .default("pending")
      .notNull(),
    remarks: text("remarks"),
    /** Digital signature image (e.g. signed PNG of the executive's seal). */
    signatureUrl: text("signature_url"),
    /** PKI / digital-signature certificate hash for legal verification
     * (พ.ร.บ. ปฏิบัติราชการทางอิเล็กทรอนิกส์ พ.ศ. 2565, `docs/e-sarabun.md`). */
    digitalSignatureHash: text("digital_signature_hash"),
    actionTakenAt: timestamp("action_taken_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    docStepIdx: uniqueIndex("approval_doc_step_order_idx").on(
      table.documentId,
      table.stepOrder,
    ),
    approverIdx: index("approval_steps_approver_idx").on(table.approverUserId),
  }),
);

/**
 * Unified system audit log — every compliance-relevant action across
 * modules, with old/new value tracking and request context
 * (`schema.md` §5; helper: `src/lib/audit.ts` `logAuditEvent`).
 */
export const sysAuditLogs = pgTable(
  "sys_audit_logs",
  {
    id: serial("id").primaryKey(),
    /** e.g. 'E_APPROVAL' | 'ITA' | 'DYNAMIC_PAGE' | 'NAVIGATION'. */
    module: varchar("module", { length: 50 }).notNull(),
    /** e.g. 'CREATE' | 'UPDATE' | 'DELETE' | 'APPROVE' | 'REJECT'. */
    action: varchar("action", { length: 50 }).notNull(),
    /** ID of the target resource. */
    entityId: varchar("entity_id", { length: 100 }),
    /** User who executed the action. */
    actorUserId: text("actor_user_id").notNull(),
    /** Detailed change tracking. */
    oldValues: jsonb("old_values"),
    newValues: jsonb("new_values"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    /** Request security context. */
    ipAddress: varchar("ip_address", { length: 45 }),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    moduleActionIdx: index("sys_audit_module_action_idx").on(
      table.module,
      table.action,
    ),
    actorIdx: index("sys_audit_actor_idx").on(table.actorUserId),
    createdAtIdx: index("sys_audit_created_at_idx").on(table.createdAt),
  }),
);

/** Specialized audit log for e-Approval workflows (`schema.md` §5). */
export const approvalAuditLogs = pgTable(
  "approval_audit_logs",
  {
    id: serial("id").primaryKey(),
    documentId: integer("document_id")
      .references(() => approvalDocuments.id, { onDelete: "cascade" })
      .notNull(),
    actorUserId: text("actor_user_id").notNull(),
    /** 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'CANCELED'. */
    action: varchar("action", { length: 50 }).notNull(),
    comment: text("comment"),
    /** Evidence detail per event (e.g. { stepOrder, hasDigitalSignature }). */
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    ipAddress: varchar("ip_address", { length: 45 }),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    docAuditIdx: index("approval_audit_doc_id_idx").on(table.documentId),
  }),
);

/** Full rows as returned by a SELECT (includes audit timestamps). */
export type ApprovalTemplateRow = typeof approvalTemplates.$inferSelect;
export type NewApprovalTemplateRow = typeof approvalTemplates.$inferInsert;
export type ApprovalTemplateStepRow = typeof approvalTemplateSteps.$inferSelect;
export type NewApprovalTemplateStepRow =
  typeof approvalTemplateSteps.$inferInsert;
export type ApprovalDocumentRow = typeof approvalDocuments.$inferSelect;
export type NewApprovalDocumentRow = typeof approvalDocuments.$inferInsert;
export type ApprovalStepRow = typeof approvalSteps.$inferSelect;
export type NewApprovalStepRow = typeof approvalSteps.$inferInsert;
export type SysAuditLogRow = typeof sysAuditLogs.$inferSelect;
export type NewSysAuditLogRow = typeof sysAuditLogs.$inferInsert;
export type ApprovalAuditLogRow = typeof approvalAuditLogs.$inferSelect;
export type NewApprovalAuditLogRow = typeof approvalAuditLogs.$inferInsert;
