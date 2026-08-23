การนำ **แนวทางที่ 1 (Integrated Dynamic Schema)** มาจัดทำกลุ่ม **บริการพื้นฐาน (Basic E-Services)** ให้สอดคล้องกับมาตรฐานเว็บไซต์ภาครัฐ เกณฑ์การประเมิน ITA/OIT และครอบคลุมองค์ประกอบคู่มือประชาชน มีรายละเอียดการออกแบบและรายการบริการดังนี้ครับ

---

### 1. รายการบริการพื้นฐานที่ใช้แนวทางที่ 1

บริการพื้นฐานส่วนใหญ่เป็นงานยื่นคำร้อง ขอรับสวัสดิการ แจ้งเรื่องร้องเรียน หรือการขอรับบริการทั่วไป ซึ่งไม่ต้องเชื่อมต่อ gateway ธนาคารซับซ้อน สามารถใช้แบบฟอร์ม Dynamic Form และยื่นเรื่องผ่าน Dynamic CMS หน้าเว็บหลักได้ทันที:

* **บริการยื่นเรื่องร้องเรียน/ร้องทุกข์ทั่วไป:** แจ้งปัญหาความเดือดร้อนในพื้นที่ (เช่น ถนนชำรุด, ไฟฟ้าดับ, ขยะมูลฝอย)
* **บริการขอรับสวัสดิการสังคม:** ยื่นคำร้องลงทะเบียนเบี้ยยังชีพผู้สูงอายุ ผู้พิการ หรือผู้ป่วยเอดส์
* **บริการยื่นคำร้องขอหนังสือรับรอง/ข้อมูลข่าวสาร:** ขอคัดสำเนาหรือขอรับข้อมูลข่าวสารตาม พ.ร.บ. ข้อมูลข่าวสารฯ
* **บริการขอรับความช่วยเหลือพื้นฐาน:** ขอความช่วยเหลือผู้ด้อยโอกาส/ผู้ป่วยติดเตียง หรือขอรับบริการน้ำอุปโภค-บริโภค
* **บริการจองคิว/จองสถานที่:** จองคิวเข้ารับบริการล่วงหน้า หรือขอใช้ห้องประชุม/สนามกีฬาของหน่วยงาน

---

### 2. โครงสร้าง Database Schema ที่ปรับปรุงเพื่อเกณฑ์ ITA/OIT

เพื่อให้สอดคล้องกับเกณฑ์คู่มือประชาชน (ต้องมี 6 องค์ประกอบครบถ้วน ไม่เว้นว่างข้อมูล) จึงออกแบบ Schema ให้เก็บข้อมูล Metadata ของคู่มือร่วมกับตัวบริการ ดังนี้:

```typescript
import {
  pgTable,
  serial,
  integer,
  varchar,
  boolean,
  timestamp,
  jsonb,
  text,
} from "drizzle-orm/pg-core";

export type LocalizedText = { th: string; en: string };

// โครงสร้างองค์ประกอบคู่มือประชาชนตามเกณฑ์ ITA/OIT (6 ข้อบังคับ)
export type CitizenManualDetail = {
  serviceName: LocalizedText;          // (1) ชื่องาน
  processSteps: LocalizedText[];       // (2) วิธีการ/ขั้นตอนการขอรับบริการ
  duration: LocalizedText;             // (3) ระยะเวลาที่ใช้ในการขอรับบริการ
  channels: LocalizedText[];           // (4) ช่องทางให้บริการ / ส่วนงานรับผิดชอบ
  feeInfo: LocalizedText;              // (5) ค่าธรรมเนียม (หากไม่มี ต้องระบุชัดเจนว่า "ไม่มีค่าธรรมเนียม")
  requiredDocuments: LocalizedText[];  // (6) รายการเอกสารหลักฐาน (หากไม่มี ต้องระบุชัดเจนว่า "ไม่มี")
};

// ==========================================
// ตารางรายการบริการ E-Service พื้นฐาน (Master Services)
// ==========================================
export const basicEServices = pgTable("basic_e_services", {
  id: serial("id").primaryKey(),
  serviceCode: varchar("service_code", { length: 50 }).notNull().unique(), // เช่น 'SERV-COMPLAINT', 'SERV-WELFARE'
  
  title: jsonb("title").$type<LocalizedText>().notNull(),
  category: jsonb("category").$type<LocalizedText>().notNull(),
  
  // ลิงก์ไฟล์คู่มือประชาชน (PDF/URL)
  manualUrl: varchar("manual_url", { length: 500 }),
  
  // ข้อมูลคู่มือประชาชนฉบับเต็ม 6 องค์ประกอบ (สำหรับแสดงผลหน้าเว็บตอบโจทย์ ITA)
  manualDetail: jsonb("manual_detail").$type<CitizenManualDetail>().notNull(),
  
  // Dynamic Form Fields Builder (ระบุ input ที่ต้องกรอกในบริการนั้นๆ)
  formSchema: jsonb("form_schema").$type<Record<string, any>>().default({}).notNull(),
  
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ==========================================
// ตารางเก็บข้อมูลการยื่นคำร้อง (Submissions)
// ==========================================
export const basicEServiceSubmissions = pgTable("basic_e_service_submissions", {
  id: serial("id").primaryKey(),
  trackingCode: varchar("tracking_code", { length: 32 }).notNull().unique(), // รหัสติดตามสถานะ
  serviceId: integer("service_id")
    .references(() => basicEServices.id, { onDelete: "cascade" })
    .notNull(),
  
  formData: jsonb("form_data").$type<Record<string, any>>().notNull(), // ผลการกรอกแบบฟอร์ม
  attachments: jsonb("attachments").default([]).notNull(),
  
  status: varchar("status", { length: 30 }).default("pending").notNull(), // 'pending' | 'in_progress' | 'completed' | 'rejected'
  adminResponse: text("admin_response"), // คำตอบรับ/ข้อความจากเจ้าหน้าที่
  
  applicantName: varchar("applicant_name", { length: 255 }).notNull(),
  applicantPhone: varchar("applicant_phone", { length: 50 }).notNull(),
  applicantEmail: varchar("applicant_email", { length: 255 }),
  
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

```

---

### 3. จุดเด่นและข้อควรระวังในการปฏิบัติตามเกณฑ์ ITA/OIT

1. **เช็กลิสต์ 6 องค์ประกอบในคู่มือ:** ทุกบริการพื้นฐานที่สร้างขึ้น ต้องแสดงข้อมูลให้ครบทั้ง 6 ข้อ (ชื่องาน, ขั้นตอน, ระยะเวลา, ช่องทาง, ค่าธรรมเนียม, เอกสารที่ต้องใช้) โดยในส่วน **ค่าธรรมเนียม** และ **เอกสาร** ห้ามเว้นว่าง หากไม่มีค่าธรรมเนียม/เอกสาร ให้ระบุชัดเจนว่า `"ไม่มีค่าธรรมเนียมในการขอรับบริการ"` หรือ `"ไม่มีรายการเอกสารหลักฐาน"`
2. **ห้ามใช้คู่มือเจ้าหน้าที่แทนคู่มือประชาชน:** คู่มือที่แสดงต้องเป็นแนวทางการขอรับบริการสำหรับประชาชน/ผู้มาติดต่อ ไม่ใช่คู่มือการทำงานภายในของเจ้าหน้าที่
3. **ระบบติดตามสถานะ (Tracking):** เมื่อประชาชนยื่นคำร้องผ่าน `basicEServiceSubmissions` ระบบต้องออก `trackingCode` ให้ประชาชนนำไปค้นหาเพื่อติดตามความก้าวหน้าการดำเนินงานได้จริง

---


นี่คือชุดโค้ดตัวอย่างแบบสมบูรณ์ (**Example Code**) สำหรับการนำ **แนวทางที่ 1 (Integrated Dynamic Schema)** ไปปรับใช้งานจริงในโปรเจกต์ **Next.js (App Router)** ร่วมกับ **Drizzle ORM**, **PostgreSQL** และ **Server Actions**

โครงสร้างนี้ครอบคลุมทั้ง **การนิยาม Database Schema (รวม 6 องค์ประกอบคู่มือประชาชนตามเกณฑ์ ITA O28)**, **Server Action สำหรับรับยื่นคำร้องเบื้องต้นพร้อมออก Tracking Code** และ **ระบบ e-Approval / Digital Signature สำหรับเจ้าหน้าที่**

---

### 1. Database Schema (`src/db/schema/e-service-basic.ts`)

รองรับทั้ง Master Data ของบริการพื้นฐาน (พร้อม 6 องค์ประกอบคู่มือประชาชน), Dynamic Form Payload, e-Approval Workflows และ Audit Log

```typescript
import {
  pgTable,
  serial,
  integer,
  varchar,
  text,
  timestamp,
  jsonb,
  boolean,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ----------------------------------------------------------------------
// Shard Types & Interfaces
// ----------------------------------------------------------------------
export type LocalizedText = {
  th: string;
  en: string;
};

// องค์ประกอบคู่มือประชาชนตามเกณฑ์ ITA / OIT (ข้อ O28 - ครบ 6 ข้อบังคับ)
export type CitizenManualDetail = {
  serviceName: LocalizedText;         // (1) ชื่องาน
  processSteps: LocalizedText[];      // (2) วิธีการ/ขั้นตอนการขอรับบริการ
  duration: LocalizedText;            // (3) ระยะเวลาที่ใช้ในการขอรับบริการ
  channels: LocalizedText[];          // (4) ช่องทางให้บริการ / ส่วนงานรับผิดชอบ
  feeInfo: LocalizedText;             // (5) ค่าธรรมเนียม (ระบุชัดเจนหากไม่มีค่าธรรมเนียม)
  requiredDocuments: LocalizedText[]; // (6) รายการเอกสารหลักฐาน (ระบุชัดเจนหากไม่มี)
};

export type AttachmentItem = {
  fileName: string;
  fileUrl: string;
  fileSize: number;
  fileKey?: string;
};

export type BasicSubmissionStatus = "pending" | "in_review" | "approved" | "rejected";
export type ApprovalStepStatus = "pending" | "approved" | "rejected" | "skipped";

// ======================================================================
// 1. ตารางรายการบริการ E-Service พื้นฐาน (Master Catalog)
// ======================================================================
export const basicEServices = pgTable(
  "basic_e_services",
  {
    id: serial("id").primaryKey(),
    serviceCode: varchar("service_code", { length: 50 }).notNull().unique(), // เช่น 'SERV-COMPLAINT', 'SERV-WELFARE'
    
    title: jsonb("title").$type<LocalizedText>().notNull(),
    description: jsonb("description").$type<LocalizedText>(),
    category: jsonb("category").$type<LocalizedText>().notNull(),
    
    // ลิงก์ไฟล์คู่มือประชาชน (PDF/External Document)
    manualUrl: varchar("manual_url", { length: 500 }),
    
    // ข้อมูลคู่มือประชาชนฉบับเต็ม 6 องค์ประกอบ (สำคัญสำหรับการประเมิน ITA O28)
    manualDetail: jsonb("manual_detail").$type<CitizenManualDetail>().notNull(),
    
    // โครงสร้างฟอร์ม Dynamic แบบ JSON Schema
    formSchema: jsonb("form_schema").$type<Record<string, any>>().default({}).notNull(),
    
    isActive: boolean("is_active").default(true).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    codeIdx: uniqueIndex("basic_e_services_code_idx").on(table.serviceCode),
    activeIdx: index("basic_e_services_active_idx").on(table.isActive),
  })
);

// ======================================================================
// 2. ตารางเก็บข้อมูลการยื่นคำร้องและสถานะ (Submissions)
// ======================================================================
export const basicEServiceSubmissions = pgTable(
  "basic_e_service_submissions",
  {
    id: serial("id").primaryKey(),
    trackingCode: varchar("tracking_code", { length: 32 }).notNull().unique(), // เช่น 'TRK-20260818-9A2F'
    serviceId: integer("service_id")
      .references(() => basicEServices.id, { onDelete: "cascade" })
      .notNull(),
    
    // เก็บ Payload คำร้องและไฟล์แนบ
    formData: jsonb("form_data").$type<Record<string, any>>().notNull(),
    attachments: jsonb("attachments").$type<AttachmentItem[]>().default([]).notNull(),
    
    // สถานะ Workflow และขั้นตอนปัจจุบัน
    status: varchar("status", { length: 30 })
      .$type<BasicSubmissionStatus>()
      .default("pending")
      .notNull(),
    currentStepOrder: integer("current_step_order").default(1).notNull(),
    
    adminResponse: text("admin_response"), // ข้อความตอบกลับถึงประชาชน
    
    // ข้อมูลผู้ยื่นคำร้อง
    applicantName: varchar("applicant_name", { length: 255 }).notNull(),
    applicantPhone: varchar("applicant_phone", { length: 50 }).notNull(),
    applicantEmail: varchar("applicant_email", { length: 255 }),
    
    submittedAt: timestamp("submitted_at").defaultNow().notNull(),
    completedAt: timestamp("completed_at"),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    trackingIdx: uniqueIndex("basic_e_sub_tracking_idx").on(table.trackingCode),
    statusIdx: index("basic_e_sub_status_idx").on(table.status),
    serviceIdx: index("basic_e_sub_service_idx").on(table.serviceId),
  })
);

// ======================================================================
// 3. ตารางขั้นตอน e-Approval และลงนามดิจิทัล (Approval Steps)
// ======================================================================
export const basicEServiceApprovalSteps = pgTable(
  "basic_e_service_approval_steps",
  {
    id: serial("id").primaryKey(),
    submissionId: integer("submission_id")
      .references(() => basicEServiceSubmissions.id, { onDelete: "cascade" })
      .notNull(),
    stepOrder: integer("step_order").notNull(),
    stepName: jsonb("step_name").$type<LocalizedText>().notNull(), // เช่น "ตรวจสอบเอกสาร", "ลงนามอนุมัติ"
    
    approverUserId: text("approver_user_id").notNull(),
    status: varchar("status", { length: 20 })
      .$type<ApprovalStepStatus>()
      .default("pending")
      .notNull(),
    
    remarks: text("remarks"),
    
    // ลายมือชื่อดิจิทัล (Digital Signature / PKI Hash)
    signatureUrl: text("signature_url"),
    digitalSignatureHash: text("digital_signature_hash"),
    
    actionTakenAt: timestamp("action_taken_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    subStepOrderIdx: uniqueIndex("basic_e_sub_step_order_idx").on(
      table.submissionId,
      table.stepOrder
    ),
    approverIdx: index("basic_e_approval_approver_idx").on(table.approverUserId),
  })
);

// ======================================================================
// 4. ตาราง Audit Logs สำหรับการตรวจสอบความโปร่งใส (ITA Governance)
// ======================================================================
export const basicEServiceAuditLogs = pgTable(
  "basic_e_service_audit_logs",
  {
    id: serial("id").primaryKey(),
    submissionId: integer("submission_id")
      .references(() => basicEServiceSubmissions.id, { onDelete: "cascade" })
      .notNull(),
    actorUserId: text("actor_user_id").notNull(),
    action: varchar("action", { length: 50 }).notNull(), // 'SUBMIT', 'APPROVE', 'REJECT', 'SIGN'
    ipAddress: varchar("ip_address", { length: 45 }),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    subAuditIdx: index("basic_e_audit_sub_idx").on(table.submissionId),
  })
);

// ----------------------------------------------------------------------
// Relations Setup
// ----------------------------------------------------------------------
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
  })
);

export const basicEServiceApprovalStepsRelations = relations(
  basicEServiceApprovalSteps,
  ({ one }) => ({
    submission: one(basicEServiceSubmissions, {
      fields: [basicEServiceApprovalSteps.submissionId],
      references: [basicEServiceSubmissions.id],
    }),
  })
);

```

---

### 2. Server Action สำหรับยื่นคำร้องฝั่งประชาชน (`src/app/actions/e-service-actions.ts`)

ทำหน้าที่รับข้อมูล ยื่นเรื่องเข้าสู่ระบบ และสร้าง `trackingCode` แบบสุ่มความยาว 12 ตัวอักษรพร้อมปี/เดือน/วัน

```typescript
"use server";

import { db } from "@/db";
import {
  basicEServiceSubmissions,
  basicEServiceApprovalSteps,
  basicEServiceAuditLogs,
  AttachmentItem,
} from "@/db/schema/e-service-basic";
import type { LocalizedText } from "@/lib/i18n-utils";

export interface SubmitBasicEServiceInput {
  serviceId: number;
  formData: Record<string, any>;
  attachments?: AttachmentItem[];
  applicantName: string;
  applicantPhone: string;
  applicantEmail?: string;
  
  // กำหนดขั้นตอนการอนุมัติเบื้องต้น (เช่น นิติกรตรวจเอกสาร -> หัวหน้าอนุมัติ)
  initialApprovers?: Array<{ userId: string; stepName: LocalizedText }>;
}

// ฟังก์ชันสุ่มรหัส Tracking Code
function generateTrackingCode(): string {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomHex = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `TRK-${dateStr}-${randomHex}`;
}

export async function submitBasicEService(input: SubmitBasicEServiceInput) {
  try {
    const trackingCode = generateTrackingCode();

    const result = await db.transaction(async (tx) => {
      // 1. บันทึกคำร้อง (Submission)
      const [submission] = await tx
        .insert(basicEServiceSubmissions)
        .values({
          trackingCode,
          serviceId: input.serviceId,
          formData: input.formData,
          attachments: input.attachments || [],
          applicantName: input.applicantName,
          applicantPhone: input.applicantPhone,
          applicantEmail: input.applicantEmail,
          status: "pending",
          submittedAt: new Date(),
        })
        .returning();

      // 2. สร้างขั้นตอนการอนุมัติ (หากมีการระบุ Approver Flow)
      if (input.initialApprovers && input.initialApprovers.length > 0) {
        const stepsToInsert = input.initialApprovers.map((approver, index) => ({
          submissionId: submission.id,
          stepOrder: index + 1,
          stepName: approver.stepName,
          approverUserId: approver.userId,
          status: "pending" as const,
        }));

        await tx.insert(basicEServiceApprovalSteps).values(stepsToInsert);
      }

      // 3. บันทึก Audit Log สำหรับการยื่นคำร้อง
      await tx.insert(basicEServiceAuditLogs).values({
        submissionId: submission.id,
        actorUserId: input.applicantName, // บันทึกชื่อผู้ยื่นเรื่อง
        action: "SUBMIT_REQUEST",
        metadata: { trackingCode, serviceId: input.serviceId },
      });

      return submission;
    });

    return {
      success: true,
      trackingCode: result.trackingCode,
      submissionId: result.id,
    };
  } catch (error) {
    console.error("Failed to submit basic E-Service:", error);
    return { success: false, error: "Database transaction failed" };
  }
}

```

---

### 3. Server Action สำหรับเจ้าหน้าที่กดอนุมัติและลงนามดิจิทัล (`src/app/actions/e-approval-actions.ts`)

ประมวลผลการอนุมัติ e-Approval บันทึกลายมือชื่อดิจิทัล อัปเดตสถานะ Workflow และบันทึก Audit Log อย่างปลอดภัย

```typescript
"use server";

import { db } from "@/db";
import {
  basicEServiceSubmissions,
  basicEServiceApprovalSteps,
  basicEServiceAuditLogs,
} from "@/db/schema/e-service-basic";
import { eq, and } from "drizzle-orm";

export interface ApproveAndSignStepInput {
  submissionId: number;
  stepOrder: number;
  approverUserId: string;
  remarks?: string;
  signatureUrl?: string;
  digitalSignatureHash?: string;
  ipAddress?: string;
}

export async function approveAndSignStep(input: ApproveAndSignStepInput) {
  try {
    return await db.transaction(async (tx) => {
      // 1. อัปเดตขั้นตอนการอนุมัติและบันทึก Signature Hash
      await tx
        .update(basicEServiceApprovalSteps)
        .set({
          status: "approved",
          remarks: input.remarks,
          signatureUrl: input.signatureUrl,
          digitalSignatureHash: input.digitalSignatureHash,
          actionTakenAt: new Date(),
        })
        .where(
          and(
            eq(basicEServiceApprovalSteps.submissionId, input.submissionId),
            eq(basicEServiceApprovalSteps.stepOrder, input.stepOrder),
            eq(basicEServiceApprovalSteps.approverUserId, input.approverUserId)
          )
        );

      // 2. ตรวจสอบว่ามีขั้นตอนถัดไปหรือไม่
      const steps = await tx.query.basicEServiceApprovalSteps.findMany({
        where: eq(basicEServiceApprovalSteps.submissionId, input.submissionId),
      });

      const hasNextStep = steps.some((s) => s.stepOrder > input.stepOrder);

      if (hasNextStep) {
        // มีขั้นตอนถัดไป -> ขยับ Step Order และปรับสถานะเป็น in_review
        await tx
          .update(basicEServiceSubmissions)
          .set({
            currentStepOrder: input.stepOrder + 1,
            status: "in_review",
            updatedAt: new Date(),
          })
          .where(eq(basicEServiceSubmissions.id, input.submissionId));
      } else {
        // อนุมัติเสร็จสมบูรณ์ทุกขั้นตอน -> ปิดงานอนุมัติ
        await tx
          .update(basicEServiceSubmissions)
          .set({
            status: "approved",
            completedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(basicEServiceSubmissions.id, input.submissionId));
      }

      // 3. บันทึก Audit Log ลายมือชื่อและการอนุมัติ
      await tx.insert(basicEServiceAuditLogs).values({
        submissionId: input.submissionId,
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
    console.error("Failed to approve and sign step:", error);
    return { success: false, error: "Approval transaction failed" };
  }
}

```