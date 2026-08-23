/**
 * OpenITA — e-Services consolidated schema.
 *
 * All 4 microservice schemas consolidated into the portal's database:
 *
 * 1. **e-Tax** — tax_assessments + tax_payment_logs
 * 2. **e-Building** — building_permits + building_permit_signatures
 * 3. **e-Licensing** — license_applications + license_approvals
 * 4. **e-Certificate** — certificate_requests + certificate_audit_logs
 *
 * Convention: serial PKs, text-based status enums, standard audit columns.
 */
import {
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

// ---------------------------------------------------------------------------
// e-Tax — Tax Assessments & Payment Logs
// ---------------------------------------------------------------------------

export const taxAssessments = pgTable(
  "tax_assessments",
  {
    id: serial("id").primaryKey(),
    taxPayerNationalId: varchar("tax_payer_national_id", { length: 13 }).notNull(),
    taxType: varchar("tax_type", { length: 50 }).notNull(),
    assessmentYear: integer("assessment_year").notNull(),
    amountInSatang: integer("amount_in_satang").notNull(),
    status: varchar("status", { length: 30 }).default("UNPAID").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    taxStatusIdx: index("tax_assessments_status_idx").on(table.status),
    taxYearIdx: index("tax_assessments_year_idx").on(table.assessmentYear),
    taxPayerIdx: index("tax_assessments_payer_idx").on(table.taxPayerNationalId),
    taxCreatedAtIdx: index("tax_assessments_created_at_idx").on(table.createdAt),
  }),
);

export const taxPaymentLogs = pgTable("tax_payment_logs", {
  id: serial("id").primaryKey(),
  assessmentId: integer("assessment_id")
    .references(() => taxAssessments.id, { onDelete: "cascade" })
    .notNull(),
  transactionRef: varchar("transaction_ref", { length: 100 }).notNull().unique(),
  paymentMethod: varchar("payment_method", { length: 50 }).notNull(),
  paidAmountInSatang: integer("paid_amount_in_satang").notNull(),
  paidAt: timestamp("paid_at").defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// e-Building — Building Permits & PKI Signatures
// ---------------------------------------------------------------------------

export const buildingPermits = pgTable(
  "building_permits",
  {
    id: serial("id").primaryKey(),
    permitTrackingCode: varchar("permit_tracking_code", { length: 50 }).notNull().unique(),
    applicantId: varchar("applicant_id", { length: 100 }).notNull(),
    blueprintFileUrls: jsonb("blueprint_file_urls").$type<string[]>().notNull(),
    currentWorkflowStep: integer("current_workflow_step").default(1).notNull(),
    status: varchar("status", { length: 30 }).default("SUBMITTED").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    permitTrackingIdx: uniqueIndex("building_permits_tracking_idx").on(table.permitTrackingCode),
    permitApplicantIdx: index("building_permits_applicant_idx").on(table.applicantId),
    permitStatusIdx: index("building_permits_status_idx").on(table.status),
    permitCreatedAtIdx: index("building_permits_created_at_idx").on(table.createdAt),
  }),
);

export const buildingPermitSignatures = pgTable("building_permit_signatures", {
  id: serial("id").primaryKey(),
  permitId: integer("permit_id")
    .references(() => buildingPermits.id, { onDelete: "cascade" })
    .notNull(),
  engineerOfficerId: varchar("engineer_officer_id", { length: 100 }).notNull(),
  digitalSignatureHash: text("digital_signature_hash").notNull(),
  signedPdfUrl: text("signed_pdf_url").notNull(),
  signedAt: timestamp("signed_at").defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// e-Licensing — License Applications & Multi-stage Approvals
// ---------------------------------------------------------------------------

export const licenseApplications = pgTable(
  "license_applications",
  {
    id: serial("id").primaryKey(),
    applicationCode: varchar("application_code", { length: 50 }).notNull().unique(),
    applicantId: varchar("applicant_id", { length: 100 }).notNull(),
    businessType: varchar("business_type", { length: 50 }).notNull(),
    attachedDocUrls: jsonb("attached_doc_urls").$type<string[]>().notNull(),
    currentWorkflowStep: integer("current_workflow_step").default(1).notNull(),
    status: varchar("status", { length: 30 }).default("SUBMITTED").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    licenseCodeIdx: uniqueIndex("license_applications_code_idx").on(table.applicationCode),
    licenseApplicantIdx: index("license_applications_applicant_idx").on(table.applicantId),
    licenseStatusIdx: index("license_applications_status_idx").on(table.status),
    licenseCreatedAtIdx: index("license_applications_created_at_idx").on(table.createdAt),
  }),
);

export const licenseApprovals = pgTable("license_approvals", {
  id: serial("id").primaryKey(),
  applicationId: integer("application_id")
    .references(() => licenseApplications.id, { onDelete: "cascade" })
    .notNull(),
  approverId: varchar("approver_id", { length: 100 }).notNull(),
  decision: varchar("decision", { length: 30 }).notNull(),
  remark: text("remark"),
  approvedAt: timestamp("approved_at").defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// e-Certificate — Certificate Requests & Audit Logs
// ---------------------------------------------------------------------------

export const certificateRequests = pgTable(
  "certificate_requests",
  {
    id: serial("id").primaryKey(),
    requestCode: varchar("request_code", { length: 50 }).notNull().unique(),
    requesterId: varchar("requester_id", { length: 100 }).notNull(),
    certificateType: varchar("certificate_type", { length: 50 }).notNull(),
    status: varchar("status", { length: 30 }).default("PENDING").notNull(),
    issuedPdfUrl: text("issued_pdf_url"),
    eWatermarkHash: text("e_watermark_hash"),
    digitalSignatureHash: text("digital_signature_hash"),
    issuedAt: timestamp("issued_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    certRequestIdx: uniqueIndex("certificate_requests_code_idx").on(table.requestCode),
    certRequesterIdx: index("certificate_requests_requester_idx").on(table.requesterId),
    certStatusIdx: index("certificate_requests_status_idx").on(table.status),
    certCreatedAtIdx: index("certificate_requests_created_at_idx").on(table.createdAt),
  }),
);

export const certificateAuditLogs = pgTable("certificate_audit_logs", {
  id: serial("id").primaryKey(),
  actorId: varchar("actor_id", { length: 100 }).notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  targetType: varchar("target_type", { length: 50 }).notNull(),
  targetId: varchar("target_id", { length: 100 }).notNull(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// Row types
// ---------------------------------------------------------------------------

export type TaxAssessmentRow = typeof taxAssessments.$inferSelect;
export type TaxPaymentLogRow = typeof taxPaymentLogs.$inferSelect;
export type BuildingPermitRow = typeof buildingPermits.$inferSelect;
export type BuildingPermitSignatureRow = typeof buildingPermitSignatures.$inferSelect;
export type LicenseApplicationRow = typeof licenseApplications.$inferSelect;
export type LicenseApprovalRow = typeof licenseApprovals.$inferSelect;
export type CertificateRequestRow = typeof certificateRequests.$inferSelect;
export type CertificateAuditLogRow = typeof certificateAuditLogs.$inferSelect;
