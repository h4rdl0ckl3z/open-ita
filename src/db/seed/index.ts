/**
 * OpenITA — Seed data (run: `npm run db:seed`).
 *
 * Seeds the single webconfig row so the production read path (`getOrgTheme`
 * / `getWebConfig` in data-service.ts) has something to serve: active theme
 * from `mockTheme` (the same document demo mode serves) + `SITE_CONFIG`
 * identity. Idempotent — re-running upserts the row.
 *
 * Also creates the admin account (Better Auth) used to sign in to the
 * /admin editors. Credentials come from `ADMIN_EMAIL` / `ADMIN_PASSWORD` env
 * vars (defaults below); the account is created via the **Admin plugin's**
 * `auth.api.createUser` — same endpoint as `authClient.admin.createUser` — so
 * the user row, the credential account (password hashed exactly like a
 * browser sign-up) and the `admin` role are all set in one call. Idempotent —
 * an existing account with the same email is left untouched (re-running does
 * not reset the password).
 *
 * Finally, seeds the **content tables** (`src/db/schema/content.ts`) from the
 * mock dataset — the production target for `getDocuments()` / `getNews()` /
 * `getProcurementItems()` / `getArchiveReports()` / `getIndicators()` /
 * `getEServices()` / `getCorporateContent()`. Each insert is
 * `onConflictDoNothing()`, so re-running is a no-op for already-seeded rows
 * (existing rows — including any edited in production — are never touched).
 * The ITA portion (documents, indicators, ITA-linked posts) lives in
 * `seed/ita.ts` (`seedIta()`).
 */
import { inArray, sql } from "drizzle-orm";

import { getDb } from "@/db";
import {
  archiveReports,
  corporateContent,
  eServiceStats,
  eServices,
  posts,
  procurementItems,
} from "@/db/schema/content";
import {
  basicEServiceApprovalSteps,
  basicEServiceAuditLogs,
  basicEServices,
  basicEServiceSubmissions,
  type BasicApprovalStepStatus,
  type BasicAttachmentItem,
  type BasicEmailCheck,
  type BasicSubmissionStatus,
} from "@/db/schema/e-service-basic";
import { webConfig } from "@/db/schema/settings";
import { users } from "@/db/schema/auth-schema";
import { seedApproval } from "./approval";
import { seedNavigation, seedPages } from "./navigation";
import { seedOrgChart } from "./org-chart";
import { seedTiptapPages } from "./pages";
import { seedThemeSettings } from "./theme-settings";
import { seedWebSettings } from "./web-settings";
import {
  mockArchiveReports,
  mockCorporateContent,
  mockNews,
  mockProcurementItems,
  mockTheme,
} from "@/data/mock-data";
import { mockBasicEServices, mockEServices } from "@/data/mock-eservices";
import { auth } from "@/lib/auth";
import { DEFAULT_SITE_CONFIG, SITE_CONFIG, WEB_CONFIG_ID } from "@/lib/config";
import type { LocalizedText } from "@/types/open-ita";
import { seedIta } from "./ita";
import { seedEServiceSystems } from "./eservice-systems";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@thungsuk.go.th";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin1234";
const ADMIN_NAME = process.env.ADMIN_NAME ?? "Site Admin";
const ADMIN_USERNAME = process.env.ADMIN_USERNAME ?? "admin";

export async function seedWebConfig(): Promise<void> {
  const db = getDb();
  await db
    .insert(webConfig)
    .values({
      id: WEB_CONFIG_ID,
      egpId: SITE_CONFIG.egpId,
      orgType: mockTheme.orgType,
      theme: mockTheme,
      themeVersion: mockTheme.version,
      publishedAt: null,
      siteConfig: DEFAULT_SITE_CONFIG,
    })
    .onConflictDoUpdate({
      target: webConfig.id,
      set: {
        egpId: sql`excluded.egp_id`,
        orgType: sql`excluded.org_type`,
        theme: sql`excluded.theme`,
        themeVersion: sql`excluded.theme_version`,
        publishedAt: sql`excluded.published_at`,
        siteConfig: sql`excluded.site_config`,
      },
    });
}

/**
 * Seeds the content tables from the mock dataset. Every insert is
 * `onConflictDoNothing()` keyed on the natural primary key (`id` /
 * `ita_code` / `code` / `fiscal_year` / `slug`), so the script is idempotent
 * and never overwrites production edits.
 *
 * The one deliberate exception is **ITA-linked posts** (`posts.ita_id` set):
 * their `content` (disclosure body + the องค์ประกอบด้านข้อมูล checklist)
 * follows the mock dataset as the source of truth, so re-running the seed
 * *refreshes* it (`onConflictDoUpdate`) instead of skipping the row — this is
 * what keeps the DB in sync when the manual checklist evolves (e.g. posts
 * seeded before `content.components` existed). Non-ITA posts keep the
 * insert-or-skip contract.
 */
export async function seedContent(): Promise<void> {
  const db = getDb();

  // News / announcements / job postings / events (ITA-linked posts are
  // seeded by `seedIta()` in `seed/ita.ts`).
  await db
    .insert(posts)
    .values(mockNews.filter((post) => !post.itaId))
    .onConflictDoNothing();

  // e-GP procurement notices.
  await db.insert(procurementItems).values(mockProcurementItems).onConflictDoNothing();

  // Annual ITA assessment reports.
  await db.insert(archiveReports).values(mockArchiveReports).onConflictDoNothing();

  // LAO e-services — `slug` is unique; refresh the spec fields (code/icon/
  // service/manual URLs, active flag, sort order) from the mock dataset on
  // every run so existing rows pick up the `e-services.md` columns added
  // after they were first seeded (the localised bodies are kept in sync the
  // same way).
  await db
    .insert(eServices)
    .values(mockEServices)
    .onConflictDoUpdate({
      target: eServices.slug,
      set: {
        title: sql.raw(`excluded.title`),
        shortDesc: sql.raw(`excluded.short_desc`),
        description: sql.raw(`excluded.description`),
        category: sql.raw(`excluded.category`),
        status: sql.raw(`excluded.status`),
        audience: sql.raw(`excluded.audience`),
        fees: sql.raw(`excluded.fees`),
        processingTime: sql.raw(`excluded.processing_time`),
        prerequisites: sql.raw(`excluded.prerequisites`),
        steps: sql.raw(`excluded.steps`),
        documents: sql.raw(`excluded.documents`),
        manualDetail: sql.raw(`excluded.manual_detail`),
        thaId: sql.raw(`excluded.tha_id`),
        code: sql.raw(`excluded.code`),
        icon: sql.raw(`excluded.icon`),
        serviceUrl: sql.raw(`excluded.service_url`),
        manualUrl: sql.raw(`excluded.manual_url`),
        isActive: sql.raw(`excluded.is_active`),
        sortOrder: sql.raw(`excluded.sort_order`),
      },
    });

  // Corporate homepage content — single fixed row (like web_config).
  await db
    .insert(corporateContent)
    .values({ id: "default", content: mockCorporateContent })
    .onConflictDoNothing();
}

/**
 * Seeds the basic (on-site) e-service catalog (docs/eservices/build_in.md §1)
 * — complaints, welfare, information requests, assistance and booking — from
 * the mock dataset. Upsert keyed on `serviceCode`, so re-running refreshes
 * the 6-element citizen manual and the dynamic form schema without touching
 * submissions (they FK to `id`).
 */
export async function seedBasicEServices(): Promise<void> {
  const db = getDb();
  await db
    .insert(basicEServices)
    .values(mockBasicEServices)
    .onConflictDoUpdate({
      target: basicEServices.serviceCode,
      set: {
        title: sql.raw(`excluded.title`),
        category: sql.raw(`excluded.category`),
        manualUrl: sql.raw(`excluded.manual_url`),
        manualDetail: sql.raw(`excluded.manual_detail`),
        formSchema: sql.raw(`excluded.form_schema`),
        isActive: sql.raw(`excluded.is_active`),
        sortOrder: sql.raw(`excluded.sort_order`),
      },
    });
}

/**
 * Demo citizen submissions for the basic e-services (Approach-1 flow) — one
 * per workflow state so the admin review screen and the public tracking
 * page are demonstrable out of the box:
 *
 * - SERV-COMPLAINT — `pending`, first step awaiting review (no email);
 * - SERV-BOOKING   — `pending`, first step awaiting review (with email);
 * - SERV-WELFARE   — `in_review`: step 1 approved + signed, step 2 pending;
 * - SERV-INFO      — `approved` with staff response + notification email;
 * - SERV-ASSIST    — `rejected` with remarks + notification email.
 *
 * Fixed tracking codes make the seed idempotent (skips existing codes). The
 * demo data is gated to non-production, like the e-approval demo, because
 * it contains fake citizen personal data.
 */
type DemoBasicSubmission = {
  trackingCode: string;
  serviceCode: string;
  status: BasicSubmissionStatus;
  applicantName: string;
  applicantPhone: string;
  applicantEmail?: string;
  /** LINE user ID — when set, results are also pushed via LINE OA. */
  lineUserId?: string;
  /** Submit-time deliverability status (defaults to "ok" when an email is set). */
  emailCheckStatus?: BasicEmailCheck["status"];
  /** Uploaded attachments (optional — most demo rows have none). */
  attachments?: BasicAttachmentItem[];
  formData: Record<string, unknown>;
  /** Days before now the application was submitted. */
  submittedDaysAgo: number;
  steps: Array<{
    stepName: LocalizedText;
    status: BasicApprovalStepStatus;
    /** Role the step is routed to (role-based approver routing). */
    role?: string;
    /** Whether the assigned approver was already notified of this step. */
    notified?: boolean;
    remarks?: string;
    signed?: boolean;
    resolvedDaysAgo?: number;
  }>;
  adminResponse?: string;
};

const DEMO_BASIC_SUBMISSIONS: DemoBasicSubmission[] = [
  {
    trackingCode: "TRK-20260818-5F1A",
    serviceCode: "SERV-COMPLAINT",
    status: "pending",
    applicantName: "สมชาย ใจดี",
    applicantPhone: "081-234-5678",
    formData: {
      issueType: "ถนนชำรุด",
      location: "หมู่ 4 ถนนสุขใจ ซอย 3",
      detail: "ถนนเป็นหลุมขนาดใหญ่บริเวณหน้าซอย 3 ทำให้รถสัญจรลำบาก",
    },
    submittedDaysAgo: 2 / 24,
    steps: [
      {
        stepName: {
          th: "ตรวจสอบเอกสารและอนุมัติคำร้อง",
          en: "Review documents & approve the request",
        },
        status: "pending",
      },
    ],
  },
  {
    trackingCode: "TRK-20260818-7C3B",
    serviceCode: "SERV-BOOKING",
    status: "pending",
    applicantName: "ปราณี แซ่ลิ้ม",
    applicantPhone: "089-765-4321",
    applicantEmail: "pranee@example.com",
    formData: {
      bookingType: "ห้องประชุม",
      bookingDate: "2026-08-25",
      bookingTime: "13.00–16.30 น.",
      detail: "ประชุมคณะกรรมการพัฒนาชุมชน 20 ท่าน",
    },
    submittedDaysAgo: 0.5 / 24,
    steps: [
      {
        stepName: {
          th: "ตรวจสอบและยืนยันการจอง",
          en: "Review & confirm the booking",
        },
        status: "pending",
      },
    ],
  },
  {
    trackingCode: "TRK-20260817-2D8E",
    serviceCode: "SERV-WELFARE",
    status: "in_review",
    applicantName: "ประภาพร ศรีสุข",
    applicantPhone: "086-111-2233",
    applicantEmail: "prapaporn@example.com",
    formData: {
      welfareType: "เบี้ยยังชีพผู้สูงอายุ",
      nationalId: "3-1015-00123-45-6",
      address: "123 หมู่ 4 ต.ทุ่งสุข อ.เมือง จ.สมุทรปราการ 10270",
      bankAccount: "123-4-56789-0",
    },
    submittedDaysAgo: 1,
    steps: [
      {
        stepName: {
          th: "ตรวจสอบเอกสารสิทธิ์",
          en: "Verify eligibility documents",
        },
        status: "approved",
        remarks: "เอกสารครบถ้วน อยู่ระหว่างตรวจสอบสิทธิ์",
        signed: true,
        resolvedDaysAgo: 0.5,
      },
      {
        stepName: {
          th: "อนุมัติการจ่ายเบี้ยยังชีพ",
          en: "Approve the allowance payment",
        },
        status: "pending",
        // Role-based routing: this step awaits the division head (director).
        role: "director",
        notified: true,
      },
    ],
  },
  {
    trackingCode: "TRK-20260815-9A2F",
    serviceCode: "SERV-INFO",
    status: "approved",
    applicantName: "วิไล รักเรียน",
    applicantPhone: "082-333-4455",
    applicantEmail: "wilai@example.com",
    lineUserId: "U1234567890abcdef0123456789abcdef",
    formData: {
      requestType: "หนังสือรับรองถิ่นที่อยู่",
      detail: "ขอหนังสือรับรองถิ่นที่อยู่เพื่อใช้ยื่นกับธนาคาร",
    },
    submittedDaysAgo: 3,
    steps: [
      {
        stepName: {
          th: "ตรวจสอบคำขอและออกเอกสาร",
          en: "Review the request & issue the certificate",
        },
        status: "approved",
        remarks: "อนุมัติแล้ว รอรับเอกสาร ณ สำนักงาน",
        signed: true,
        resolvedDaysAgo: 2,
      },
    ],
    adminResponse:
      "พิจารณาแล้ว อนุญาตให้ออกหนังสือรับรองถิ่นที่อยู่ — กรุณารับเอกสาร ณ สำนักงาน อบต. ทุ่งสุข",
    attachments: [
      {
        fileName: "scan-บัตรประชาชน-วิไล.pdf",
        fileUrl: "/uploads/demo/wilai-id-card.pdf",
        fileSize: 245760,
        fileKey: "demo/wilai-id-card.pdf",
      },
    ],
  },
  {
    trackingCode: "TRK-20260813-4B7C",
    serviceCode: "SERV-ASSIST",
    status: "rejected",
    applicantName: "มานพ ทองดี",
    applicantPhone: "085-556-7788",
    applicantEmail: "manop@example.com",
    formData: {
      assistType: "น้ำอุปโภค-บริโภค",
      detail: "ขอรับการสนับสนุนน้ำอุปโภค-บริโภคช่วงฤดูแล้ง",
    },
    submittedDaysAgo: 5,
    // `no_mx` demonstrates the amber "no mail server" badge in the admin
    // review screen — the notification for this submission cannot be
    // delivered to the domain.
    emailCheckStatus: "no_mx",
    steps: [
      {
        stepName: {
          th: "ตรวจสอบข้อมูลผู้ขอรับความช่วยเหลือ",
          en: "Verify the assistance request",
        },
        status: "rejected",
        remarks: "ไม่พบข้อมูลการลงทะเบียนผู้มีสิทธิในพื้นที่",
        resolvedDaysAgo: 4,
      },
    ],
    adminResponse:
      "ไม่สามารถอนุมัติได้ เนื่องจากไม่พบหลักฐานการเป็นผู้มีสิทธิในเขตพื้นที่ — ติดต่อเจ้าหน้าที่เพื่อขอรับคำปรึกษา",
  },
];

/**
 * Seeds the demo submissions (fixed tracking codes → idempotent), their
 * approval steps, the per-submission audit trail, and the `EMAIL_SENT`
 * entries for terminal states so the admin email preview works out of the
 * box. Only inserts submissions whose tracking code is not already present;
 * steps/audit rows are only written for newly inserted submissions.
 */
export async function seedBasicEServiceSubmissions(
  approverUserId: string,
): Promise<void> {
  const db = getDb();
  const codes = DEMO_BASIC_SUBMISSIONS.map((demo) => demo.trackingCode);
  const existing = new Set(
    (
      await db
        .select({ trackingCode: basicEServiceSubmissions.trackingCode })
        .from(basicEServiceSubmissions)
        .where(inArray(basicEServiceSubmissions.trackingCode, codes))
    ).map((row) => row.trackingCode),
  );

  const services = await db
    .select({ id: basicEServices.id, serviceCode: basicEServices.serviceCode })
    .from(basicEServices)
    .where(
      inArray(
        basicEServices.serviceCode,
        DEMO_BASIC_SUBMISSIONS.map((demo) => demo.serviceCode),
      ),
    );
  const serviceIdByCode = new Map(services.map((row) => [row.serviceCode, row.id]));

  let inserted = 0;
  for (const demo of DEMO_BASIC_SUBMISSIONS) {
    if (existing.has(demo.trackingCode)) continue;
    const serviceId = serviceIdByCode.get(demo.serviceCode);
    if (!serviceId) continue; // catalog row missing — skip quietly

    const submittedAt = new Date(Date.now() - demo.submittedDaysAgo * 86_400_000);
    const pendingIndex = demo.steps.findIndex((step) => step.status === "pending");
    const terminal = demo.status === "approved" || demo.status === "rejected";

    const [submission] = await db
      .insert(basicEServiceSubmissions)
      .values({
        trackingCode: demo.trackingCode,
        serviceId,
        formData: demo.formData,
        attachments: demo.attachments ?? [],
        status: demo.status,
        currentStepOrder: pendingIndex === -1 ? demo.steps.length : pendingIndex + 1,
        applicantName: demo.applicantName,
        applicantPhone: demo.applicantPhone,
        applicantEmail: demo.applicantEmail ?? null,
        lineUserId: demo.lineUserId ?? null,
        emailCheck: demo.applicantEmail
          ? {
              status: demo.emailCheckStatus ?? "ok",
              checkedAt: submittedAt.toISOString(),
            }
          : null,
        adminResponse: demo.adminResponse ?? null,
        submittedAt,
        completedAt: terminal
          ? new Date(submittedAt.getTime() + 86_400_000)
          : null,
      })
      .onConflictDoNothing()
      .returning();
    if (!submission) continue;
    inserted += 1;

    for (const [index, step] of demo.steps.entries()) {
      const resolved = step.status !== "pending";
      const resolvedAt = resolved
        ? new Date(
            submittedAt.getTime() +
              (step.resolvedDaysAgo ?? 1) * 86_400_000,
          )
        : null;
      await db.insert(basicEServiceApprovalSteps).values({
        submissionId: submission.id,
        stepOrder: index + 1,
        stepName: step.stepName,
        approverUserId,
        approverRole: step.role ?? null,
        notifiedAt: step.notified ? resolvedAt ?? submittedAt : null,
        status: step.status,
        remarks: step.remarks ?? null,
        digitalSignatureHash: step.signed
          ? `DEMO-${demo.trackingCode}-${index + 1}`
          : null,
        actionTakenAt: resolvedAt,
      });
    }

    // Per-submission audit trail, in timeline order.
    await db.insert(basicEServiceAuditLogs).values({
      submissionId: submission.id,
      actorUserId: demo.applicantName,
      action: "SUBMIT",
      metadata: { trackingCode: demo.trackingCode, serviceCode: demo.serviceCode },
      createdAt: submittedAt,
    });
    for (const [index, step] of demo.steps.entries()) {
      if (step.status === "approved") {
        await db.insert(basicEServiceAuditLogs).values({
          submissionId: submission.id,
          actorUserId: approverUserId,
          action: "APPROVE_AND_SIGN",
          metadata: {
            stepOrder: index + 1,
            hasDigitalSignature: Boolean(step.signed),
          },
          createdAt: new Date(
            submittedAt.getTime() +
              (step.resolvedDaysAgo ?? 1) * 86_400_000,
          ),
        });
      } else if (step.status === "rejected") {
        await db.insert(basicEServiceAuditLogs).values({
          submissionId: submission.id,
          actorUserId: approverUserId,
          action: "REJECT",
          metadata: { stepOrder: index + 1, remarks: step.remarks },
          createdAt: new Date(
            submittedAt.getTime() +
              (step.resolvedDaysAgo ?? 1) * 86_400_000,
          ),
        });
      }
    }

    // Role-based approver routing: record the step notification sent to the
    // assigned approver (so the admin timeline shows APPROVER_NOTIFIED).
    const notifiedStep = demo.steps.find((step) => step.notified);
    if (notifiedStep) {
      await db.insert(basicEServiceAuditLogs).values({
        submissionId: submission.id,
        actorUserId: "system",
        action: "APPROVER_NOTIFIED",
        metadata: {
          to: "director@thungsuk.go.th",
          stepOrder:
            demo.steps.findIndex((step) => step === notifiedStep) + 1,
          role: notifiedStep.role ?? null,
          deliveryStatus: "sent",
          subject: `[OpenITA] มีคำร้องรอการพิจารณา ${demo.trackingCode} / awaiting your approval`,
        },
        createdAt: new Date(submittedAt.getTime() + 86_400_000),
      });
    }

    // LINE OA push sent to the applicant (terminal states only) — so the
    // admin LINE-notification preview has data without a real LINE channel.
    if (demo.lineUserId && terminal) {
      await db.insert(basicEServiceAuditLogs).values({
        submissionId: submission.id,
        actorUserId: "system",
        action: "LINE_SENT",
        metadata: {
          to: demo.lineUserId,
          status: demo.status,
          deliveryStatus: "sent",
        },
        createdAt: new Date(submittedAt.getTime() + 86_400_000),
      });
    }

    // Notification email sent to the applicant (terminal states only) — so
    // the admin email preview has data without running the real mailer.
    if (demo.applicantEmail && terminal) {
      const subject =
        demo.status === "approved"
          ? `[OpenITA] คำร้อง ${demo.trackingCode} ได้รับการอนุมัติแล้ว / approved`
          : `[OpenITA] คำร้อง ${demo.trackingCode} ไม่อนุมัติ / rejected`;
      await db.insert(basicEServiceAuditLogs).values({
        submissionId: submission.id,
        actorUserId: "system",
        action: "EMAIL_SENT",
        metadata: {
          to: demo.applicantEmail,
          status: demo.status,
          deliveryStatus: "sent",
          subject,
        },
        createdAt: new Date(submittedAt.getTime() + 86_400_000),
      });
    }
  }

  console.log(
    `Seeded ${inserted} demo basic e-service submissions` +
      ` (${DEMO_BASIC_SUBMISSIONS.length - inserted} already present).`,
  );
}

/**
 * Demo e-service usage statistics (ITA/OIT §3.4) — monthly counters spread
 * across the current and previous calendar year so the report
 * (`/admin/eservices/statistics`) shows both views. Inserted with
 * `onConflictDoNothing` on the (service, year, month) unique index, so
 * re-running never overwrites counters that real visitors have produced.
 */
const DEMO_ESERVICE_STATS: Array<{
  serviceId: string;
  year: number;
  month: number;
  clicks: number;
  manual: number;
}> = [
  // Current year (2026) — Jan … Aug (Aug is a partial month).
  { serviceId: "es-01", year: 2026, month: 1, clicks: 120, manual: 14 },
  { serviceId: "es-01", year: 2026, month: 2, clicks: 98, manual: 11 },
  { serviceId: "es-01", year: 2026, month: 3, clicks: 132, manual: 18 },
  { serviceId: "es-01", year: 2026, month: 4, clicks: 85, manual: 9 },
  { serviceId: "es-01", year: 2026, month: 5, clicks: 96, manual: 12 },
  { serviceId: "es-01", year: 2026, month: 6, clicks: 110, manual: 15 },
  { serviceId: "es-01", year: 2026, month: 7, clicks: 124, manual: 16 },
  { serviceId: "es-01", year: 2026, month: 8, clicks: 45, manual: 6 },
  { serviceId: "es-02", year: 2026, month: 1, clicks: 40, manual: 5 },
  { serviceId: "es-02", year: 2026, month: 2, clicks: 36, manual: 4 },
  { serviceId: "es-02", year: 2026, month: 3, clicks: 52, manual: 7 },
  { serviceId: "es-02", year: 2026, month: 4, clicks: 30, manual: 3 },
  { serviceId: "es-02", year: 2026, month: 5, clicks: 38, manual: 5 },
  { serviceId: "es-02", year: 2026, month: 6, clicks: 44, manual: 6 },
  { serviceId: "es-02", year: 2026, month: 7, clicks: 41, manual: 5 },
  { serviceId: "es-02", year: 2026, month: 8, clicks: 18, manual: 2 },
  { serviceId: "es-03", year: 2026, month: 1, clicks: 25, manual: 3 },
  { serviceId: "es-03", year: 2026, month: 2, clicks: 30, manual: 4 },
  { serviceId: "es-03", year: 2026, month: 5, clicks: 22, manual: 3 },
  { serviceId: "es-03", year: 2026, month: 6, clicks: 28, manual: 4 },
  { serviceId: "es-03", year: 2026, month: 8, clicks: 10, manual: 2 },
  { serviceId: "es-04", year: 2026, month: 3, clicks: 18, manual: 2 },
  { serviceId: "es-04", year: 2026, month: 4, clicks: 14, manual: 2 },
  { serviceId: "es-04", year: 2026, month: 7, clicks: 20, manual: 3 },
  { serviceId: "es-05", year: 2026, month: 2, clicks: 35, manual: 8 },
  { serviceId: "es-05", year: 2026, month: 5, clicks: 42, manual: 10 },
  { serviceId: "es-05", year: 2026, month: 7, clicks: 38, manual: 9 },
  { serviceId: "es-06", year: 2026, month: 3, clicks: 22, manual: 5 },
  { serviceId: "es-06", year: 2026, month: 6, clicks: 28, manual: 7 },
  { serviceId: "es-08", year: 2026, month: 2, clicks: 60, manual: 45 },
  { serviceId: "es-08", year: 2026, month: 6, clicks: 55, manual: 40 },
  { serviceId: "es-09", year: 2026, month: 1, clicks: 12, manual: 8 },
  { serviceId: "es-09", year: 2026, month: 7, clicks: 15, manual: 10 },
  // Previous year (2025) — a few months so the year switcher has history.
  { serviceId: "es-01", year: 2025, month: 9, clicks: 88, manual: 10 },
  { serviceId: "es-01", year: 2025, month: 10, clicks: 102, manual: 12 },
  { serviceId: "es-01", year: 2025, month: 11, clicks: 94, manual: 11 },
  { serviceId: "es-01", year: 2025, month: 12, clicks: 118, manual: 14 },
  { serviceId: "es-02", year: 2025, month: 11, clicks: 33, manual: 4 },
  { serviceId: "es-02", year: 2025, month: 12, clicks: 37, manual: 5 },
  { serviceId: "es-08", year: 2025, month: 12, clicks: 48, manual: 35 },
  { serviceId: "es-05", year: 2025, month: 11, clicks: 28, manual: 6 },
  { serviceId: "es-05", year: 2025, month: 12, clicks: 32, manual: 7 },
  { serviceId: "es-06", year: 2025, month: 10, clicks: 15, manual: 3 },
  { serviceId: "es-06", year: 2025, month: 12, clicks: 20, manual: 5 },
];

export async function seedEServiceStats(): Promise<void> {
  const db = getDb();
  await db
    .insert(eServiceStats)
    .values(
      DEMO_ESERVICE_STATS.map((stat) => ({
        serviceId: stat.serviceId,
        year: stat.year,
        month: stat.month,
        clickCount: stat.clicks,
        manualCount: stat.manual,
      })),
    )
    .onConflictDoNothing({
      target: [eServiceStats.serviceId, eServiceStats.year, eServiceStats.month],
    });
}

/** Creates the admin account (if missing) and promotes it to role `superAdmin`. */
export async function seedAdmin(): Promise<void> {
  const db = getDb();

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(sql`lower(${users.email}) = lower(${ADMIN_EMAIL})`)
    .limit(1);

  if (existing.length === 0) {
    // Admin plugin path: creates the user row, hashes the password and links
    // the credential account, and sets the role in a single call. Called from
    // a script there is no request/session context, so the admin permission
    // check is skipped (the endpoint only enforces it for HTTP requests with
    // a session — see better-auth's create-user route).
    const { user } = await auth.api.createUser({
      body: {
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        name: ADMIN_NAME,
        // Additional user fields (username plugin) go through `data` for the
        // admin create-user endpoint in better-auth 1.6.x.
        data: { username: ADMIN_USERNAME },
        role: "superAdmin",
      },
    });
    console.log(`Created admin account "${user.email}".`);
  } else {
    console.log(`Admin account "${ADMIN_EMAIL}" already exists — skipped.`);
  }

  // `createUser` doesn't verify the email (no email-verification flow here)
  // — mark the seeded admin as verified so sign-in is unconditional. The
  // role set here is `superAdmin` (RBAC: src/lib/auth-permissions.ts). Also
  // backfill the username on pre-username installs so sign-in with the
  // username works on existing databases too.
  await db
    .update(users)
    .set({
      role: "superAdmin",
      emailVerified: true,
      username: sql`coalesce(${users.username}, ${ADMIN_USERNAME})`,
    })
    .where(sql`lower(${users.email}) = lower(${ADMIN_EMAIL})`);
}

async function main() {
  const db = getDb();
  // Production (`NODE_ENV=production`) seeds the full dataset: site identity
  // + theme, the admin account, the ITA indicators / disclosure records
  // (ITA year 2569), the portal structure (navigation + pages), **and** the
  // content tables (news, e-GP notices, archive reports, e-services,
  // corporate content, e-service usage stats) from the bundled mock dataset
  // — so a fresh production DB boots fully populated. Only the e-approval
  // demo workflow (sample in-flight document + audit trail) stays
  // non-production: it is pure demo data with no public surface.
  const isProduction = process.env.NODE_ENV === "production";
  await seedWebConfig();
  await seedWebSettings();
  await seedAdmin();
  // ITA documents / indicators / disclosure posts — before general content.
  await seedIta();
  // Org chart — the O1 structure the evaluation links to.
  await seedOrgChart();
  await seedContent();
  // Basic (on-site) e-services — Approach-1 catalog.
  await seedBasicEServices();
  // E-service usage stats — after content so the FK targets exist.
  await seedEServiceStats();
  // Consolidated e-service system tables (tax, permits, licenses, certificates).
  await seedEServiceSystems();
  // Navigation + pages (portal structure the evaluation links to).
  await seedNavigation();
  await seedPages();
  await seedTiptapPages();
  await seedThemeSettings();
  if (!isProduction) {
    // e-approval demo data (refactorCode/schema.md §1–§2, §4–§5).
    const [admin] = await db
      .select({ id: users.id })
      .from(users)
      .where(sql`lower(${users.email}) = lower(${ADMIN_EMAIL})`)
      .limit(1);
    const approverUserId = admin?.id ?? "";
    await seedApproval(approverUserId);
    // Basic e-service demo submissions (every workflow state) + audit trail.
    await seedBasicEServiceSubmissions(approverUserId || "admin");
  }
}

main()
  .then(() => {
    console.log(
      "Seeded web_config row, admin account and content tables (mock → DB).",
    );
    process.exit(0);
  })
  .catch((error) => {
    console.error("Failed to seed:", error);
    process.exit(1);
  });
