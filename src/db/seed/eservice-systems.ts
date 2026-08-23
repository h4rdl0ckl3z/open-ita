/**
 * OpenITA — Seed data for the 4 consolidated e-service system tables.
 *
 * Each table gets a realistic set of demo rows covering every lifecycle state
 * so the admin dashboard and public service pages are fully demonstrable.
 * Idempotent: uses `onConflictDoNothing()` / fixed unique values.
 *
 * Run via `npm run db:seed` (called from `seed/index.ts`).
 */
import { getDb } from "@/db";
import {
  taxAssessments,
  taxPaymentLogs,
  buildingPermits,
  buildingPermitSignatures,
  licenseApplications,
  licenseApprovals,
  certificateRequests,
  certificateAuditLogs,
} from "@/db/schema/eservices";

// ---------------------------------------------------------------------------
// e-Tax — Tax Assessments + Payment Logs
// ---------------------------------------------------------------------------

const TAX_ASSESSMENTS = [
  {
    id: 1,
    taxPayerNationalId: "1101500123456",
    taxType: "LAND_BUILDING",
    assessmentYear: 2569,
    amountInSatang: 1250000, // 12,500.00 ฿
    status: "PAID",
  },
  {
    id: 2,
    taxPayerNationalId: "1101500987654",
    taxType: "LAND_BUILDING",
    assessmentYear: 2569,
    amountInSatang: 875000, // 8,750.00 ฿
    status: "UNPAID",
  },
  {
    id: 3,
    taxPayerNationalId: "1101500123456",
    taxType: "SIGN",
    assessmentYear: 2569,
    amountInSatang: 250000, // 2,500.00 ฿
    status: "PAID",
  },
  {
    id: 4,
    taxPayerNationalId: "1101500555555",
    taxType: "LAND_BUILDING",
    assessmentYear: 2568,
    amountInSatang: 1500000, // 15,000.00 ฿
    status: "PAID",
  },
  {
    id: 5,
    taxPayerNationalId: "1101500666666",
    taxType: "WASTE",
    assessmentYear: 2569,
    amountInSatang: 120000, // 1,200.00 ฿
    status: "EXPIRED",
  },
];

const TAX_PAYMENTS = [
  {
    assessmentId: 1,
    transactionRef: "TXN-2569-001-PP",
    paymentMethod: "PROMPTPAY",
    paidAmountInSatang: 1250000,
    paidAt: new Date("2026-03-15T10:30:00Z"),
  },
  {
    assessmentId: 3,
    transactionRef: "TXN-2569-003-CC",
    paymentMethod: "CREDIT_CARD",
    paidAmountInSatang: 250000,
    paidAt: new Date("2026-04-01T14:22:00Z"),
  },
  {
    assessmentId: 4,
    transactionRef: "TXN-2568-004-BK",
    paymentMethod: "BANK_TRANSFER",
    paidAmountInSatang: 1500000,
    paidAt: new Date("2025-12-20T09:15:00Z"),
  },
];

// ---------------------------------------------------------------------------
// e-Building — Building Permits + Signatures
// ---------------------------------------------------------------------------

const BUILDING_PERMITS = [
  {
    id: 1,
    permitTrackingCode: "BP-2569-001",
    applicantId: "1101500123456",
    blueprintFileUrls: ["/uploads/demo/blueprint-001.pdf", "/uploads/demo/site-plan-001.pdf"],
    currentWorkflowStep: 2,
    status: "IN_PROGRESS",
  },
  {
    id: 2,
    permitTrackingCode: "BP-2569-002",
    applicantId: "1101500987654",
    blueprintFileUrls: ["/uploads/demo/blueprint-002.pdf"],
    currentWorkflowStep: 3,
    status: "APPROVED",
  },
  {
    id: 3,
    permitTrackingCode: "BP-2569-003",
    applicantId: "1101500555555",
    blueprintFileUrls: [],
    currentWorkflowStep: 1,
    status: "SUBMITTED",
  },
];

const PERMIT_SIGNATURES = [
  {
    permitId: 2,
    engineerOfficerId: "ENG-2569-001",
    digitalSignatureHash: "pkisig-demo-001-a1b2c3d4",
    signedPdfUrl: "/uploads/demo/signed-permit-002.pdf",
    signedAt: new Date("2026-07-10T11:00:00Z"),
  },
];

// ---------------------------------------------------------------------------
// e-Licensing — License Applications + Approvals
// ---------------------------------------------------------------------------

const LICENSE_APPLICATIONS = [
  {
    id: 1,
    applicationCode: "LA-2569-001",
    applicantId: "1101500123456",
    businessType: "DANGEROUS",
    attachedDocUrls: ["/uploads/demo/biz-license-001.pdf", "/uploads/demo/floor-plan-001.pdf"],
    currentWorkflowStep: 1,
    status: "SUBMITTED",
  },
  {
    id: 2,
    applicationCode: "LA-2569-002",
    applicantId: "1101500987654",
    businessType: "HEALTH",
    attachedDocUrls: ["/uploads/demo/biz-license-002.pdf"],
    currentWorkflowStep: 3,
    status: "APPROVED",
  },
  {
    id: 3,
    applicationCode: "LA-2569-003",
    applicantId: "1101500666666",
    businessType: "PLACE_OF_SERVICE",
    attachedDocUrls: [],
    currentWorkflowStep: 2,
    status: "IN_PROGRESS",
  },
];

const LICENSE_APPROVALS = [
  {
    applicationId: 2,
    approverId: "STAFF-001",
    decision: "APPROVED",
    remark: "เอกสารครบถ้วน สถานที่ผ่านเกณฑ์",
    approvedAt: new Date("2026-06-20T15:00:00Z"),
  },
];

// ---------------------------------------------------------------------------
// e-Certificate — Certificate Requests + Audit Logs
// ---------------------------------------------------------------------------

const CERTIFICATE_REQUESTS = [
  {
    id: 1,
    requestCode: "CERT-2569-001",
    requesterId: "1101500123456",
    certificateType: "RESIDENCY",
    status: "ISSUED",
    issuedPdfUrl: "/uploads/demo/cert-residency-001.pdf",
    eWatermarkHash: "ewm-a1b2c3d4e5f6",
    digitalSignatureHash: "dsig-001-x9y8z7",
    issuedAt: new Date("2026-08-01T10:00:00Z"),
  },
  {
    id: 2,
    requestCode: "CERT-2569-002",
    requesterId: "1101500987654",
    certificateType: "INCOME",
    status: "PENDING",
    issuedPdfUrl: null,
    eWatermarkHash: null,
    digitalSignatureHash: null,
    issuedAt: null,
  },
  {
    id: 3,
    requestCode: "CERT-2569-003",
    requesterId: "1101500555555",
    certificateType: "MARRIAGE",
    status: "ISSUED",
    issuedPdfUrl: "/uploads/demo/cert-marriage-003.pdf",
    eWatermarkHash: "ewm-f6e5d4c3b2a1",
    digitalSignatureHash: "dsig-003-q1w2e3",
    issuedAt: new Date("2026-07-25T09:30:00Z"),
  },
  {
    id: 4,
    requestCode: "CERT-2569-004",
    requesterId: "1101500666666",
    certificateType: "STATUS",
    status: "PENDING",
    issuedPdfUrl: null,
    eWatermarkHash: null,
    digitalSignatureHash: null,
    issuedAt: null,
  },
];

const CERT_AUDIT_LOGS = [
  {
    actorId: "1101500123456",
    action: "REQUEST_CREATED",
    targetType: "certificate_request",
    targetId: "1",
    metadata: { requestCode: "CERT-2569-001" },
    createdAt: new Date("2026-07-28T08:00:00Z"),
  },
  {
    actorId: "STAFF-001",
    action: "ISSUED",
    targetType: "certificate_request",
    targetId: "1",
    metadata: { requestCode: "CERT-2569-001", certificateType: "RESIDENCY" },
    createdAt: new Date("2026-08-01T10:00:00Z"),
  },
  {
    actorId: "1101500987654",
    action: "REQUEST_CREATED",
    targetType: "certificate_request",
    targetId: "2",
    metadata: { requestCode: "CERT-2569-002" },
    createdAt: new Date("2026-08-10T14:00:00Z"),
  },
  {
    actorId: "1101500555555",
    action: "REQUEST_CREATED",
    targetType: "certificate_request",
    targetId: "3",
    metadata: { requestCode: "CERT-2569-003" },
    createdAt: new Date("2026-07-20T11:00:00Z"),
  },
  {
    actorId: "STAFF-001",
    action: "ISSUED",
    targetType: "certificate_request",
    targetId: "3",
    metadata: { requestCode: "CERT-2569-003", certificateType: "MARRIAGE" },
    createdAt: new Date("2026-07-25T09:30:00Z"),
  },
  {
    actorId: "1101500666666",
    action: "REQUEST_CREATED",
    targetType: "certificate_request",
    targetId: "4",
    metadata: { requestCode: "CERT-2569-004" },
    createdAt: new Date("2026-08-15T16:00:00Z"),
  },
];

// ---------------------------------------------------------------------------
// Seed runner
// ---------------------------------------------------------------------------

export async function seedEServiceSystems(): Promise<void> {
  const db = getDb();

  // ── e-Tax ──────────────────────────────────────────────────────────────
  for (const a of TAX_ASSESSMENTS) {
    await db
      .insert(taxAssessments)
      .values(a)
      .onConflictDoNothing();
  }
  for (const p of TAX_PAYMENTS) {
    await db
      .insert(taxPaymentLogs)
      .values(p)
      .onConflictDoNothing();
  }

  // ── e-Building ─────────────────────────────────────────────────────────
  for (const p of BUILDING_PERMITS) {
    await db
      .insert(buildingPermits)
      .values(p)
      .onConflictDoNothing();
  }
  for (const s of PERMIT_SIGNATURES) {
    await db
      .insert(buildingPermitSignatures)
      .values(s)
      .onConflictDoNothing();
  }

  // ── e-Licensing ────────────────────────────────────────────────────────
  for (const a of LICENSE_APPLICATIONS) {
    await db
      .insert(licenseApplications)
      .values(a)
      .onConflictDoNothing();
  }
  for (const ap of LICENSE_APPROVALS) {
    await db
      .insert(licenseApprovals)
      .values(ap)
      .onConflictDoNothing();
  }

  // ── e-Certificate ──────────────────────────────────────────────────────
  for (const c of CERTIFICATE_REQUESTS) {
    await db
      .insert(certificateRequests)
      .values(c)
      .onConflictDoNothing();
  }
  for (const log of CERT_AUDIT_LOGS) {
    await db
      .insert(certificateAuditLogs)
      .values(log)
      .onConflictDoNothing();
  }

  console.log("Seeded e-service system data (tax, permits, licenses, certificates).");
}
