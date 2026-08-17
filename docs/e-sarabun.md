จากการนำเสนอ **e-Approval (Electronic Approval)** ร่วมกับบริบทของระบบสารบรรณอิเล็กทรอนิกส์ (e-Saraban) และเกณฑ์การประเมินคุณธรรมและความโปร่งใสในการดำเนินงานของหน่วยงานภาครัฐ (ITA/OIT) สามารถออกแบบและปรับใช้ Schema เพิ่มเติมเพื่อให้ **e-Approval** เชื่อมโยงกับ **e-Saraban** และรองรับข้อกำหนด **OIT** (การเปิดเผยข้อมูล/อนุมัติออนไลน์) ได้อย่างครบถ้วนดังนี้:

---

### 1. การออกแบบ Schema ปรับปรุง (Enhanced e-Approval & e-Saraban Schema)

เพื่อให้รองรับทั้งการอนุมัติเอกสารภายในองค์กร (e-Approval) การรับ-ส่งหนังสือราชการ (e-Saraban) และระบบลงนามอิเล็กทรอนิกส์ตาม พ.ร.บ. ปฏิบัติราชการทางอิเล็กทรอนิกส์ พ.ศ. 2565 สามารถปรับแต่ง Schema ใน Drizzle ORM ดังนี้:

```typescript
import {
  pgTable,
  serial,
  integer,
  varchar,
  text,
  boolean,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export type LocalizedText = {
  th: string;
  en: string;
};

export type ApprovalStatus =
  | "draft"
  | "pending"
  | "approved"
  | "rejected"
  | "canceled";

export type StepStatus = "pending" | "approved" | "rejected" | "skipped";

// ประเภทของเอกสาร (แยก e-Approval ทั่วไป กับ หนังสือราชการ e-Saraban)
export type DocumentCategory = "internal_approval" | "official_letter" | "circular_letter";

// ======================================================================
// 1. E-APPROVAL & E-SARABAN DOCUMENTS
// ======================================================================

export const approvalDocuments = pgTable(
  "approval_documents",
  {
    id: serial("id").primaryKey(),
    documentNumber: varchar("document_number", { length: 100 }).notNull(), // เช่น เลขที่หนังสือราชการ หรือ เลขที่คำร้อง
    documentCategory: varchar("document_category", { length: 50 })
      .$type<DocumentCategory>()
      .default("internal_approval")
      .notNull(),
    
    templateId: integer("template_id"),
    requesterId: text("requester_id").notNull(), // ผู้สร้าง/ผู้เสนอหนังสือ
    
    title: jsonb("title").$type<LocalizedText>().notNull(),
    description: jsonb("description").$type<LocalizedText>(),
    
    status: varchar("status", { length: 20 })
      .$type<ApprovalStatus>()
      .default("draft")
      .notNull(),
    currentStepOrder: integer("current_step_order").default(1).notNull(),

    // ข้อมูลสำหรับ e-Saraban ( e-CMS 2.0 / การรับ-ส่งภายนอก )
    sarabanMetadata: jsonb("saraban_metadata").$type<{
      speedClass?: "normal" | "urgent" | "very_urgent" | "top_secret"; // ชั้นความเร็ว
      secretClass?: "normal" | "secret" | "top_secret"; // ชั้นความลับ
      senderAgencyCode?: string; // รหัสหน่วยงานผู้ส่ง
      receiverAgencyCode?: string; // รหัสหน่วยงานผู้รับ
      ecmsMessageId?: string; // ID สำหรับอ้างอิง e-CMS 2.0
    }>(),

    attachments: jsonb("attachments")
      .default([])
      .$type<
        Array<{
          fileName: string;
          fileUrl: string;
          fileSize: number;
          fileKey?: string;
        }>
      >()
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
  })
);

// ======================================================================
// 2. APPROVAL STEPS & DIGITAL SIGNATURES (สอดคล้องกับ Mobile App & PKI)
// ======================================================================

export const approvalSteps = pgTable(
  "approval_steps",
  {
    id: serial("id").primaryKey(),
    documentId: integer("document_id")
      .references(() => approvalDocuments.id, { onDelete: "cascade" })
      .notNull(),
    stepOrder: integer("step_order").notNull(),
    stepName: jsonb("step_name").$type<LocalizedText>().notNull(), // เช่น "เสนอหัวหน้าฝ่าย", "ผู้บริหารอนุมัติ/ลงนาม"
    
    approverUserId: text("approver_user_id").notNull(),
    status: varchar("status", { length: 20 })
      .$type<StepStatus>()
      .default("pending")
      .notNull(),
    
    remarks: text("remarks"), // ข้อคิดเห็น / คำสั่งการ
    
    // ลายมือชื่อดิจิทัล (Digital Signature / PKI Certificate Hash)
    signatureUrl: text("signature_url"),
    digitalSignatureHash: text("digital_signature_hash"), // Hash สำหรับตรวจสอบความถูกต้องตามกฎหมาย
    
    actionTakenAt: timestamp("action_taken_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    docStepIdx: uniqueIndex("approval_doc_step_order_idx").on(
      table.documentId,
      table.stepOrder
    ),
    approverIdx: index("approval_steps_approver_idx").on(table.approverUserId),
  })
);

```

---

### 2. การเชื่อมโยง e-Approval เข้ากับเงื่อนไขการอนุมัติ OIT (ITA)

ตามเกณฑ์การประเมิน **OIT (ตัวชี้วัดที่ 8 - 9)** ในระบบ ITAS:

1. **ผู้บริหารตรวจสอบและอนุมัติแบบวัด OIT:** ผู้บริหารของหน่วยงานต้องทำการอนุมัติยืนยันความถูกต้องของข้อมูลผ่านระบบ ก่อนสิ้นสุดระยะเวลาที่กำหนด
2. **การนำ e-Approval มาปรับใช้ในกระบวนการ OIT:**
* **Workflow การอนุมัติข้อสอบ O1 - O43:** ก่อนที่ผู้ดูแลระบบ (Admin) จะนำ URL ข้อมูลขึ้นระบบ ITAS สามารถสร้าง **Approval Template Code: `TMP-OIT-APPROVAL**` เพื่อส่งแบบตรวจรับและยืนยันข้อมูล OIT ให้ผู้บริหารลงนามอิเล็กทรอนิกส์ก่อนได้
* **การเก็บ Log และความโปร่งใส:** ใช้ตาราง `approvalAuditLogs` เพื่อบันทึกว่าผู้บริหารท่านใดเป็นผู้อนุมัติข้อมูล OIT ในแต่ละข้อคำถาม พร้อมบันทึก Timestamp และ IP Address เพื่อเป็นหลักฐานตามหลัก Governance & Transparency

---


จากตัวอย่างในชุดเอกสารอ้างอิงและ **EXAMPLE_CODE.md** สำหรับโปรเจกต์ **OpenITA Next.js** ร่วมกับ **Drizzle ORM** และ **PostgreSQL** ด้านล่างนี้คือตัวอย่างโค้ด (Example Code) สมบูรณ์สำหรับการนำ Schema ของ **e-Approval & e-Saraban** ไปปรับใช้งานจริงในระบบ:

---

### 1. Schema Definition (`src/db/schema/approval.ts`)

รองรับการระบุประเภทหนังสือราชการ/คำขออนุมัติ การเก็บข้อมูลสารบรรณ (e-CMS 2.0) ลายมือชื่อดิจิทัล (Digital Signature/PKI) และ Audit Log สำหรับความโปร่งใสตามเกณฑ์ OIT/ITA

```typescript
import {
  pgTable,
  serial,
  integer,
  varchar,
  text,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import type { LocalizedText } from "./shared"; // อ้างอิง LocalizedText { th: string, en: string } จากชนิดข้อมูลส่วนกลาง

// ชนิดข้อมูลสำหรับสถานะและประเภท
export type ApprovalStatus =
  | "draft"
  | "pending"
  | "approved"
  | "rejected"
  | "canceled";

export type StepStatus = "pending" | "approved" | "rejected" | "skipped";

export type DocumentCategory =
  | "internal_approval"
  | "official_letter"
  | "circular_letter";

// ======================================================================
// 1. ตารางเอกสาร e-Approval & e-Saraban
// ======================================================================
export const approvalDocuments = pgTable(
  "approval_documents",
  {
    id: serial("id").primaryKey(),
    documentNumber: varchar("document_number", { length: 100 }).notNull(), // เลขที่หนังสือราชการ/คำขออนุมัติ
    documentCategory: varchar("document_category", { length: 50 })
      .$type<DocumentCategory>()
      .default("internal_approval")
      .notNull(),
    
    templateId: integer("template_id"),
    requesterId: text("requester_id").notNull(), // ID ผู้ขออนุมัติ/ผู้เสนอหนังสือ
    
    title: jsonb("title").$type<LocalizedText>().notNull(),
    description: jsonb("description").$type<LocalizedText>(),
    
    status: varchar("status", { length: 20 })
      .$type<ApprovalStatus>()
      .default("draft")
      .notNull(),
    currentStepOrder: integer("current_step_order").default(1).notNull(),

    // ข้อมูลจำเพาะสำหรับงานสารบรรณ (e-Saraban & e-CMS 2.0)
    sarabanMetadata: jsonb("saraban_metadata").$type<{
      speedClass?: "normal" | "urgent" | "very_urgent" | "top_secret";
      secretClass?: "normal" | "secret" | "top_secret";
      senderAgencyCode?: string;
      receiverAgencyCode?: string;
      ecmsMessageId?: string;
    }>(),

    // ไฟล์แนบเอกสาร
    attachments: jsonb("attachments")
      .default([])
      .$type<
        Array<{
          fileName: string;
          fileUrl: string;
          fileSize: number;
          fileKey?: string;
        }>
      >()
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
  })
);

// ======================================================================
// 2. ตารางขั้นตอนการอนุมัติและลายมือชื่อดิจิทัล (Approval Steps)
// ======================================================================
export const approvalSteps = pgTable(
  "approval_steps",
  {
    id: serial("id").primaryKey(),
    documentId: integer("document_id")
      .references(() => approvalDocuments.id, { onDelete: "cascade" })
      .notNull(),
    stepOrder: integer("step_order").notNull(),
    stepName: jsonb("step_name").$type<LocalizedText>().notNull(), // เช่น "เสนอผู้อำนวยการลงนาม"
    
    approverUserId: text("approver_user_id").notNull(),
    status: varchar("status", { length: 20 })
      .$type<StepStatus>()
      .default("pending")
      .notNull(),
    
    remarks: text("remarks"), // ข้อคิดเห็น / คำสั่งการ
    
    // ข้อมูลลายมือชื่อดิจิทัล (PKI / Digital Signature Hash)
    signatureUrl: text("signature_url"),
    digitalSignatureHash: text("digital_signature_hash"),
    
    actionTakenAt: timestamp("action_taken_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    docStepIdx: uniqueIndex("approval_doc_step_order_idx").on(
      table.documentId,
      table.stepOrder
    ),
    approverIdx: index("approval_steps_approver_idx").on(table.approverUserId),
  })
);

// ======================================================================
// 3. Audit Logs สำหรับการตรวจสอบตามเกณฑ์ OIT / ITA Governance
// ======================================================================
export const approvalAuditLogs = pgTable(
  "approval_audit_logs",
  {
    id: serial("id").primaryKey(),
    documentId: integer("document_id")
      .references(() => approvalDocuments.id, { onDelete: "cascade" })
      .notNull(),
    actorUserId: text("actor_user_id").notNull(),
    action: varchar("action", { length: 50 }).notNull(), // "CREATE", "APPROVE", "REJECT", "SIGN"
    ipAddress: varchar("ip_address", { length: 45 }),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    docAuditIdx: index("approval_audit_doc_idx").on(table.documentId),
  })
);

// --- Relations ---
export const approvalDocumentsRelations = relations(
  approvalDocuments,
  ({ many }) => ({
    steps: many(approvalSteps),
    auditLogs: many(approvalAuditLogs),
  })
);

export const approvalStepsRelations = relations(approvalSteps, ({ one }) => ({
  document: one(approvalDocuments, {
    fields: [approvalSteps.documentId],
    references: [approvalDocuments.id],
  }),
}));

export const approvalAuditLogsRelations = relations(
  approvalAuditLogs,
  ({ one }) => ({
    document: one(approvalDocuments, {
      fields: [approvalAuditLogs.documentId],
      references: [approvalDocuments.id],
    }),
  })
);

```

---

### 2. Server Actions สำหรับการสร้างคำขออนุมัติ (`src/app/actions/approval-actions.ts`)

ตัวอย่าง Server Action ใน Next.js สำหรับสร้างรายการ e-Approval พร้อมกำหนดขั้นตอนการอนุมัติแบบ Transaction

```typescript
"use server";

import { db } from "@/db";
import { approvalDocuments, approvalSteps, approvalAuditLogs } from "@/db/schema";
import type { LocalizedText } from "@/lib/i18n-utils";

export interface CreateApprovalInput {
  documentNumber: string;
  category: "internal_approval" | "official_letter" | "circular_letter";
  title: LocalizedText;
  description?: LocalizedText;
  requesterId: string;
  attachments?: Array<{ fileName: string; fileUrl: string; fileSize: number }>;
  approvers: Array<{ userId: string; stepName: LocalizedText }>;
}

export async function createApprovalRequest(input: CreateApprovalInput) {
  try {
    const result = await db.transaction(async (tx) => {
      // 1. สร้างหัวข้อเอกสาร (Approval Document)
      const [doc] = await tx
        .insert(approvalDocuments)
        .values({
          documentNumber: input.documentNumber,
          documentCategory: input.category,
          title: input.title,
          description: input.description,
          requesterId: input.requesterId,
          status: "pending",
          attachments: input.attachments || [],
          submittedAt: new Date(),
        })
        .returning();

      // 2. สร้างขั้นตอนการอนุมัติ (Approval Steps)
      const stepsToInsert = input.approvers.map((approver, index) => ({
        documentId: doc.id,
        stepOrder: index + 1,
        stepName: approver.stepName,
        approverUserId: approver.userId,
        status: "pending" as const,
      }));

      await tx.insert(approvalSteps).values(stepsToInsert);

      // 3. บันทึก Audit Log
      await tx.insert(approvalAuditLogs).values({
        documentId: doc.id,
        actorUserId: input.requesterId,
        action: "CREATE_APPROVAL_REQUEST",
        metadata: { category: input.category, totalSteps: input.approvers.length },
      });

      return doc;
    });

    return { success: true, documentId: result.id };
  } catch (error) {
    console.error("Failed to create approval request:", error);
    return { success: false, error: "Database transaction failed" };
  }
}

```

---

### 3. Server Action สำหรับการลงนาม/อนุมัติเอกสาร (`src/app/actions/sign-actions.ts`)

```typescript
"use server";

import { db } from "@/db";
import { approvalDocuments, approvalSteps, approvalAuditLogs } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function approveAndSignStep(input: {
  documentId: number;
  stepOrder: number;
  approverUserId: string;
  remarks?: string;
  signatureUrl?: string;
  digitalSignatureHash?: string;
  ipAddress?: string;
}) {
  try {
    return await db.transaction(async (tx) => {
      // 1. อัปเดตขั้นตอนการอนุมัติปัจจุบัน
      await tx
        .update(approvalSteps)
        .set({
          status: "approved",
          remarks: input.remarks,
          signatureUrl: input.signatureUrl,
          digitalSignatureHash: input.digitalSignatureHash,
          actionTakenAt: new Date(),
        })
        .where(
          and(
            eq(approvalSteps.documentId, input.documentId),
            eq(approvalSteps.stepOrder, input.stepOrder),
            eq(approvalSteps.approverUserId, input.approverUserId)
          )
        );

      // 2. ตรวจสอบว่ามีขั้นตอนถัดไปหรือไม่
      const totalSteps = await tx.query.approvalSteps.findMany({
        where: eq(approvalSteps.documentId, input.documentId),
      });

      const hasNextStep = totalSteps.some((s) => s.stepOrder > input.stepOrder);

      if (hasNextStep) {
        // เลื่อนไปยังขั้นตอนถัดไป
        await tx
          .update(approvalDocuments)
          .set({ currentStepOrder: input.stepOrder + 1, updatedAt: new Date() })
          .where(eq(approvalDocuments.id, input.documentId));
      } else {
        // อนุมัติเสร็จสิ้นสมบูรณ์ทุกขั้นตอน
        await tx
          .update(approvalDocuments)
          .set({
            status: "approved",
            completedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(approvalDocuments.id, input.documentId));
      }

      // 3. บันทึก Audit Log ลายมือชื่อดิจิทัล
      await tx.insert(approvalAuditLogs).values({
        documentId: input.documentId,
        actorUserId: input.approverUserId,
        action: "APPROVE_AND_SIGN",
        ipAddress: input.ipAddress,
        metadata: {
          stepOrder: input.stepOrder,
          hasDigitalSignature: !!input.digitalSignatureHash,
        },
      });

      return { success: true };
    });
  } catch (error) {
    console.error("Failed to approve step:", error);
    return { success: false, error: "Approval transaction failed" };
  }
}

```