/**
 * OpenITA — e-Approval workflow seed (`refactorCode/schema.md` §4–§5).
 *
 * Seeds one standard approval template (`DEFAULT`, 3 role-bound steps), one
 * sample in-flight document (`APP-2026-001`) with its per-step execution
 * rows, and demo audit entries in `approval_audit_logs` + `sys_audit_logs`.
 *
 * Idempotency:
 * - `approval_templates.code` unique → `onConflictDoNothing()`.
 * - `approval_template_steps` has no unique key — steps are only inserted
 *   when the template has none yet.
 * - `approval_documents.document_number` unique → `onConflictDoNothing()`.
 * - `approval_steps` unique (`document_id`, `step_order`) →
 *   `onConflictDoNothing()`.
 * - audit tables have no unique key — seeded only when empty.
 *
 * @param actorUserId User id used as the sample document's requester and the
 *   demo audit actor (typically the seeded admin; falls back to `"seed-admin"`).
 */
import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import {
  approvalAuditLogs,
  approvalDocuments,
  approvalSteps,
  approvalTemplateSteps,
  approvalTemplates,
  sysAuditLogs,
} from "@/db/schema/approval";

const TEMPLATE_CODE = "DEFAULT";
const SAMPLE_DOC_NUMBER = "APP-2026-001";

/** Role-bound steps of the `DEFAULT` template (RBAC roles from auth-permissions). */
const TEMPLATE_STEPS: {
  stepOrder: number;
  stepName: { th: string; en: string };
  approverRoleId: string;
}[] = [
  {
    stepOrder: 1,
    stepName: { th: "เจ้าหน้าที่ตรวจสอบเอกสาร", en: "Officer review" },
    approverRoleId: "itaCoordinator",
  },
  {
    stepOrder: 2,
    stepName: { th: "ผู้อำนวยการพิจารณา", en: "Director approval" },
    approverRoleId: "director",
  },
  {
    stepOrder: 3,
    stepName: { th: "ผู้บริหารสูงสุดอนุมัติ", en: "Executive approval" },
    approverRoleId: "superAdmin",
  },
];

/** Seeds the approval template, sample document, steps and audit trail. */
export async function seedApproval(actorUserId: string): Promise<void> {
  const db = getDb();
  const actor = actorUserId || "seed-admin";

  /* 1. Template — unique code. */
  const [insertedTemplate] = await db
    .insert(approvalTemplates)
    .values({
      code: TEMPLATE_CODE,
      name: {
        th: "ขั้นตอนการอนุมัติมาตรฐาน",
        en: "Standard approval workflow",
      },
      description: {
        th: "ขั้นตอนการอนุมัติเอกสาร 3 ระดับสำหรับงานทั่วไป",
        en: "Three-level document approval for general use",
      },
      isActive: true,
    })
    .onConflictDoNothing({ target: approvalTemplates.code })
    .returning({ id: approvalTemplates.id });

  const [existingTemplate] = await db
    .select({ id: approvalTemplates.id })
    .from(approvalTemplates)
    .where(eq(approvalTemplates.code, TEMPLATE_CODE))
    .limit(1);
  const templateId = insertedTemplate?.id ?? existingTemplate?.id;
  if (!templateId) return;

  /* 2. Template steps — only when the template has none yet. */
  const stepCount = await db
    .select({ id: approvalTemplateSteps.id })
    .from(approvalTemplateSteps)
    .where(eq(approvalTemplateSteps.templateId, templateId))
    .limit(1);
  if (stepCount.length === 0) {
    await db.insert(approvalTemplateSteps).values(
      TEMPLATE_STEPS.map((step) => ({
        templateId,
        stepOrder: step.stepOrder,
        stepName: step.stepName,
        approverRoleId: step.approverRoleId,
        isRequired: true,
      })),
    );
  }

  /* 3. Sample document — unique document number. */
  const [insertedDoc] = await db
    .insert(approvalDocuments)
    .values({
      documentNumber: SAMPLE_DOC_NUMBER,
      templateId,
      requesterId: actor,
      title: {
        th: "ตัวอย่างหนังสือขออนุมัติจัดซื้อครุภัณฑ์",
        en: "Sample equipment purchase approval request",
      },
      description: {
        th: "เอกสารตัวอย่างเพื่อทดสอบขั้นตอนการอนุมัติ",
        en: "Sample document to exercise the approval workflow",
      },
      status: "pending",
      currentStepOrder: 1,
      submittedAt: new Date(),
    })
    .onConflictDoNothing({ target: approvalDocuments.documentNumber })
    .returning({ id: approvalDocuments.id });

  const [existingDoc] = await db
    .select({ id: approvalDocuments.id })
    .from(approvalDocuments)
    .where(eq(approvalDocuments.documentNumber, SAMPLE_DOC_NUMBER))
    .limit(1);
  const documentId = insertedDoc?.id ?? existingDoc?.id;
  if (!documentId) return;

  /* 4. Document step execution — unique (document_id, step_order). */
  await db
    .insert(approvalSteps)
    .values(
      TEMPLATE_STEPS.map((step) => ({
        documentId,
        stepOrder: step.stepOrder,
        stepName: step.stepName,
        approverUserId: actor,
        status: "pending" as const,
      })),
    )
    .onConflictDoNothing({
      target: [approvalSteps.documentId, approvalSteps.stepOrder],
    });

  /* 5. Demo audit entries — only when the tables are empty. */
  const auditCount = await db
    .select({ id: approvalAuditLogs.id })
    .from(approvalAuditLogs)
    .limit(1);
  if (auditCount.length === 0) {
    await db.insert(approvalAuditLogs).values({
      documentId,
      actorUserId: actor,
      action: "SUBMITTED",
      comment: "เอกสารตัวอย่างถูกส่งเข้าระบบเพื่อทดสอบ",
    });
  }

  /* 6. Demo audit trail — a realistic spread across modules, actions and
   * dates so the `/admin/audit-logs` filters have something to search. Only
   * seeded when the table is empty (append-only compliance trail). */
  const sysAuditCount = await db
    .select({ id: sysAuditLogs.id })
    .from(sysAuditLogs)
    .limit(1);
  if (sysAuditCount.length === 0) {
    const officer = "b0a9c3d2-e4f5-4a6b-8c7d-9e0f1a2b3c4d";
    const DAY = 86_400_000;
    const entries: Array<{
      module: string;
      action: string;
      entityId: string;
      actor: string;
      daysAgo: number;
      ip: string;
      oldValues?: Record<string, unknown>;
      newValues?: Record<string, unknown>;
      metadata?: Record<string, unknown>;
    }> = [
      { module: "NAVIGATION", action: "CREATE", entityId: "about", actor, daysAgo: 14, ip: "10.0.0.5", metadata: { source: "seed" } },
      { module: "NAVIGATION", action: "UPDATE", entityId: "home", actor: officer, daysAgo: 11, ip: "10.0.0.9", metadata: { label: "hero" } },
      { module: "DYNAMIC_PAGE", action: "CREATE", entityId: "contact", actor, daysAgo: 10, ip: "10.0.0.5", metadata: { slug: "contact" } },
      { module: "ITA", action: "CREATE", entityId: "O1/2569", actor: officer, daysAgo: 9, ip: "10.0.0.9", newValues: { score: 100, status: "published" } },
      { module: "E_APPROVAL", action: "SUBMIT", entityId: SAMPLE_DOC_NUMBER, actor, daysAgo: 8, ip: "10.0.0.5", metadata: { step: 1 } },
      { module: "E_APPROVAL", action: "APPROVE", entityId: SAMPLE_DOC_NUMBER, actor, daysAgo: 7, ip: "10.0.0.5", oldValues: { status: "pending" }, newValues: { status: "approved" } },
      { module: "ITA", action: "UPDATE", entityId: "O14/2569", actor: officer, daysAgo: 7, ip: "10.0.0.9", oldValues: { score: 72 }, newValues: { score: 78 } },
      { module: "THEME", action: "UPDATE", entityId: "theme-v1", actor, daysAgo: 6, ip: "10.0.0.5", metadata: { version: 2 } },
      { module: "E_SERVICE", action: "CREATE", entityId: "tax-payment", actor: officer, daysAgo: 5, ip: "10.0.0.9" },
      { module: "E_APPROVAL", action: "REJECT", entityId: "APP-2026-002", actor, daysAgo: 5, ip: "10.0.0.5", oldValues: { status: "pending" }, newValues: { status: "rejected" }, metadata: { reason: "เอกสารไม่ครบ" } },
      { module: "DYNAMIC_PAGE", action: "UPDATE", entityId: "about", actor, daysAgo: 4, ip: "10.0.0.5" },
      { module: "E_SERVICE", action: "UPDATE", entityId: "waste-fee", actor: officer, daysAgo: 4, ip: "10.0.0.9" },
      { module: "THEME", action: "UPDATE", entityId: "theme-v2", actor, daysAgo: 3, ip: "10.0.0.5", metadata: { version: 3 } },
      { module: "E_APPROVAL", action: "SUBMIT", entityId: "APP-2026-003", actor: officer, daysAgo: 2, ip: "10.0.0.9", metadata: { step: 1 } },
      { module: "DYNAMIC_PAGE", action: "UPDATE", entityId: "contact", actor: officer, daysAgo: 2, ip: "10.0.0.9" },
      { module: "E_APPROVAL", action: "APPROVE", entityId: "APP-2026-003", actor, daysAgo: 1, ip: "10.0.0.5", oldValues: { status: "pending" }, newValues: { status: "approved" } },
      { module: "E_SERVICE", action: "UPDATE", entityId: "tax-payment", actor, daysAgo: 1, ip: "10.0.0.5", oldValues: { serviceUrl: "https://old.example.com" }, newValues: { serviceUrl: "https://pay.example.com" } },
      { module: "NAVIGATION", action: "UPDATE", entityId: "menu", actor: officer, daysAgo: 0, ip: "10.0.0.9" },
    ];
    await db.insert(sysAuditLogs).values(
      entries.map((entry) => ({
        module: entry.module,
        action: entry.action,
        entityId: entry.entityId,
        actorUserId: entry.actor,
        oldValues: entry.oldValues,
        newValues: entry.newValues,
        metadata: { source: "seed-demo", ...entry.metadata },
        ipAddress: entry.ip,
        userAgent: "OpenITA Seed Demo",
        createdAt: new Date(Date.now() - entry.daysAgo * DAY),
      })),
    );
  }
}
