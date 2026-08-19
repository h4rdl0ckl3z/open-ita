/**
 * OpenITA — Basic E-Services schema (แนวทางที่ 1 / Integrated Dynamic
 * Schema — docs/eservices/build_in.md).
 *
 * The portal hosts a second catalog of **on-site** services that citizens
 * apply for directly on the website (complaints, welfare registration,
 * information requests, assistance, booking) — as opposed to the
 * `e_services` catalog, which redirects to external microservices (แนวทางที่ 2).
 *
 * - `basic_e_services` — master catalog: the 6-element citizen manual (ITA
 *   O28) + a `formSchema` driving a dynamic application form;
 * - `basic_e_service_submissions` — one row per citizen application, with a
 *   public `trackingCode` (e.g. `TRK-20260818-9A2F`) for status lookup;
 * - `basic_e_service_approval_steps` — the e-Approval workflow for a
 *   submission (ordered steps, per-step approver, digital signature hash);
 * - `basic_e_service_audit_logs` — per-submission compliance trail
 *   (SUBMIT / APPROVE_AND_SIGN / REJECT), mirroring `approval_audit_logs`.
 *
 * Follows the project conventions: localized fields are JSONB `$type<…>()`,
 * enums are text columns with `$type<…>()` unions, ids are `serial`. All FKs
 * stay inside this module, so relations are defined here (no cross-module
 * TDZ risk) and the module is exported from `src/db/schema/index.ts`.
 */
import {
  boolean,
  foreignKey,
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
import { relations } from "drizzle-orm";

import type { CitizenManualDetail, LocalizedText } from "@/types/open-ita";

/** Submission lifecycle (`docs/eservices/build_in.md` §1). */
export type BasicSubmissionStatus =
  | "pending"
  | "in_review"
  | "approved"
  | "rejected";

/** Per-step execution state — same taxonomy as `approval_steps`. */
export type BasicApprovalStepStatus = "pending" | "approved" | "rejected" | "skipped";

/** An uploaded attachment on a submission (URL-based; media upload optional). */
export type BasicAttachmentItem = {
  fileName: string;
  fileUrl: string;
  fileSize: number;
  fileKey?: string;
};

/**
 * Submit-time email deliverability check (format + MX lookup) — advisory;
 * the real outcome is recorded in `EMAIL_SENT` audit entries when
 * notifications are sent. `ok` = valid format + the domain has mail
 * servers; `invalid` = bad format; `no_mx` = no MX records (undeliverable);
 * `unknown` = DNS lookup failed/timed out.
 */
export type BasicEmailCheck = {
  status: "ok" | "invalid" | "no_mx" | "unknown";
  checkedAt: string;
  detail?: string;
};

/** One field of the dynamic application form (`basic_e_services.form_schema`). */
export type BasicFormField = {
  name: string;
  label: LocalizedText;
  type: "text" | "textarea" | "select" | "tel" | "email" | "date";
  required?: boolean;
  /** For `type: "select"` — the selectable options. */
  options?: LocalizedText[];
};

/** The dynamic form schema of a basic e-service. */
export type BasicFormSchema = BasicFormField[];

/**
 * Master catalog of on-site basic e-services. `manualDetail` stores the
 * structured 6-element citizen manual (ITA O28) and `formSchema` drives the
 * dynamic application form rendered on `/eservices/apply/[serviceCode]`.
 */
export const basicEServices = pgTable(
  "basic_e_services",
  {
    id: serial("id").primaryKey(),
    /** Stable service code, e.g. 'SERV-COMPLAINT', 'SERV-WELFARE'. */
    serviceCode: varchar("service_code", { length: 50 }).notNull().unique(),
    title: jsonb("title").$type<LocalizedText>().notNull(),
    /** Free-form bilingual category, e.g. "ยื่นคำร้อง". */
    category: jsonb("category").$type<LocalizedText>().notNull(),
    /** Link to a printable citizen manual (PDF/URL) — optional. */
    manualUrl: varchar("manual_url", { length: 500 }),
    /** The 6-element citizen manual (ITA O28) — never blank. */
    manualDetail: jsonb("manual_detail").$type<CitizenManualDetail>().notNull(),
    /** Dynamic form fields rendered on the public apply page. */
    formSchema: jsonb("form_schema").$type<BasicFormSchema>().default([]).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    basicCodeIdx: uniqueIndex("basic_e_services_code_idx").on(table.serviceCode),
    basicActiveIdx: index("basic_e_services_active_idx").on(table.isActive),
  }),
);

/**
 * Citizen applications. `formData` holds the dynamic-form payload, and the
 * unique `trackingCode` lets applicants follow progress publicly.
 */
export const basicEServiceSubmissions = pgTable(
  "basic_e_service_submissions",
  {
    id: serial("id").primaryKey(),
    /** e.g. 'TRK-20260818-9A2F' — printed on the acknowledgement. */
    trackingCode: varchar("tracking_code", { length: 32 }).notNull().unique(),
    serviceId: integer("service_id")
      .references(() => basicEServices.id, { onDelete: "cascade" })
      .notNull(),
    /** Dynamic-form payload (see `basicEServices.formSchema`). */
    formData: jsonb("form_data").$type<Record<string, unknown>>().notNull(),
    attachments: jsonb("attachments").$type<BasicAttachmentItem[]>().default([]).notNull(),
    status: varchar("status", { length: 30 })
      .$type<BasicSubmissionStatus>()
      .default("pending")
      .notNull(),
    currentStepOrder: integer("current_step_order").default(1).notNull(),
    /** Response message from the staff back to the applicant. */
    adminResponse: text("admin_response"),
    applicantName: varchar("applicant_name", { length: 255 }).notNull(),
    applicantPhone: varchar("applicant_phone", { length: 50 }).notNull(),
    applicantEmail: varchar("applicant_email", { length: 255 }),
    /** Submit-time deliverability check of `applicantEmail` (see `BasicEmailCheck`). */
    emailCheck: jsonb("email_check").$type<BasicEmailCheck | null>(),
    /**
     * The applicant's LINE user ID (from LINE Login / LIFF) — when set,
     * approve/reject results are also pushed as a LINE message through the
     * org's LINE Official Account (in addition to email).
     */
    lineUserId: varchar("line_user_id", { length: 64 }),
    submittedAt: timestamp("submitted_at").defaultNow().notNull(),
    completedAt: timestamp("completed_at"),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    basicSubTrackingIdx: uniqueIndex("basic_e_sub_tracking_idx").on(table.trackingCode),
    basicSubStatusIdx: index("basic_e_sub_status_idx").on(table.status),
    basicSubServiceIdx: index("basic_e_sub_service_idx").on(table.serviceId),
  }),
);

/**
 * e-Approval steps of a submission (the docs' `approveAndSignStep` flow):
 * one row per ordered step, with the approver, remarks and digital signature
 * hash. One unique (submission, stepOrder) pair per submission.
 */
export const basicEServiceApprovalSteps = pgTable(
  "basic_e_service_approval_steps",
  {
    id: serial("id").primaryKey(),
    submissionId: integer("submission_id").notNull(),
    stepOrder: integer("step_order").notNull(),
    stepName: jsonb("step_name").$type<LocalizedText>().notNull(),
    /** The user who acted on the step (filled at decision time). */
    approverUserId: text("approver_user_id").notNull(),
    /**
     * The role the step is routed to (e.g. `director`) — nullable means
     * "any administrator". Role-based routing: the actor must hold this role
     * (or be a superAdmin) to approve/reject the step.
     */
    approverRole: varchar("approver_role", { length: 50 }),
    /** When the assigned approver was last notified that this step awaits them. */
    notifiedAt: timestamp("notified_at"),
    status: varchar("status", { length: 20 })
      .$type<BasicApprovalStepStatus>()
      .default("pending")
      .notNull(),
    remarks: text("remarks"),
    signatureUrl: text("signature_url"),
    /** PKI / digital-signature hash (พ.ร.บ. ปฏิบัติราชการทางอิเล็กทรอนิกส์). */
    digitalSignatureHash: text("digital_signature_hash"),
    actionTakenAt: timestamp("action_taken_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    basicSubStepIdx: uniqueIndex("basic_e_sub_step_order_idx").on(
      table.submissionId,
      table.stepOrder,
    ),
    basicApproverIdx: index("basic_e_approval_approver_idx").on(table.approverUserId),
    basicApprovalSubmissionFk: foreignKey({
      columns: [table.submissionId],
      foreignColumns: [basicEServiceSubmissions.id],
      name: "basic_approval_submission_fk",
    }).onDelete("cascade"),
  }),
);

/** Per-submission audit trail (SUBMIT / APPROVE_AND_SIGN / REJECT). */
export const basicEServiceAuditLogs = pgTable(
  "basic_e_service_audit_logs",
  {
    id: serial("id").primaryKey(),
    submissionId: integer("submission_id").notNull(),
    actorUserId: text("actor_user_id").notNull(),
    /** 'SUBMIT' | 'APPROVE_AND_SIGN' | 'REJECT'. */
    action: varchar("action", { length: 50 }).notNull(),
    ipAddress: varchar("ip_address", { length: 45 }),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    basicAuditSubIdx: index("basic_e_audit_sub_idx").on(table.submissionId),
    basicAuditSubmissionFk: foreignKey({
      columns: [table.submissionId],
      foreignColumns: [basicEServiceSubmissions.id],
      name: "basic_audit_submission_fk",
    }).onDelete("cascade"),
  }),
);

/* ── Relations (all FKs stay within this module) ──────────────────────── */

export const basicEServicesRelations = relations(basicEServices, ({ many }) => ({
  submissions: many(basicEServiceSubmissions),
}));

export const basicEServiceSubmissionsRelations = relations(
  basicEServiceSubmissions,
  ({ one, many }) => ({
    service: one(basicEServices, {
      fields: [basicEServiceSubmissions.serviceId],
      references: [basicEServices.id],
    }),
    approvalSteps: many(basicEServiceApprovalSteps),
    auditLogs: many(basicEServiceAuditLogs),
  }),
);

export const basicEServiceApprovalStepsRelations = relations(
  basicEServiceApprovalSteps,
  ({ one }) => ({
    submission: one(basicEServiceSubmissions, {
      fields: [basicEServiceApprovalSteps.submissionId],
      references: [basicEServiceSubmissions.id],
    }),
  }),
);

export const basicEServiceAuditLogsRelations = relations(
  basicEServiceAuditLogs,
  ({ one }) => ({
    submission: one(basicEServiceSubmissions, {
      fields: [basicEServiceAuditLogs.submissionId],
      references: [basicEServiceSubmissions.id],
    }),
  }),
);

/** Full rows as returned by a SELECT (includes audit timestamps). */
export type BasicEServiceRow = typeof basicEServices.$inferSelect;
export type NewBasicEServiceRow = typeof basicEServices.$inferInsert;
export type BasicEServiceSubmissionRow = typeof basicEServiceSubmissions.$inferSelect;
export type NewBasicEServiceSubmissionRow = typeof basicEServiceSubmissions.$inferInsert;
export type BasicEServiceApprovalStepRow =
  typeof basicEServiceApprovalSteps.$inferSelect;
export type NewBasicEServiceApprovalStepRow =
  typeof basicEServiceApprovalSteps.$inferInsert;
export type BasicEServiceAuditLogRow = typeof basicEServiceAuditLogs.$inferSelect;
export type NewBasicEServiceAuditLogRow = typeof basicEServiceAuditLogs.$inferInsert;
