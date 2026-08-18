"use server";

/**
 * OpenITA — Basic E-Services server actions (docs/eservices/build_in.md).
 *
 * Approach-1 flow for on-site services (complaints, welfare, information
 * requests, assistance, booking):
 *
 * - `submitBasicEService` — public: accepts the dynamic-form payload +
 *   applicant details, issues a `TRK-YYYYMMDD-XXXX` tracking code inside one
 *   transaction, opens the e-Approval workflow (default single step, or a
 *   caller-provided multi-step flow) and writes the audit trail;
 * - `approveAndSignStep` / `rejectSubmission` — admin-guarded: advance the
 *   workflow, record remarks + digital signature hash and close the
 *   submission when the final step resolves;
 * - `getSubmissionByTrackingCode` — public lookup for the /eservices/track
 *   page (submission + service + steps + audit logs).
 *
 * Auditing reuses the existing infrastructure: the per-submission
 * `basic_e_service_audit_logs` table (docs) plus the unified `sys_audit_logs`
 * trail via `logAuditEvent` (module `E_SERVICE`), so submissions surface in
 * `/admin/audit-logs` like every other compliance-relevant event.
 */
import { headers } from "next/headers";
import { and, desc, eq, ilike, inArray, or } from "drizzle-orm";

import { getDb } from "@/db";
import {
  basicEServiceApprovalSteps,
  basicEServiceAuditLogs,
  basicEServices,
  basicEServiceSubmissions,
  type BasicEServiceApprovalStepRow,
  type BasicEmailCheck,
} from "@/db/schema/e-service-basic";
import { users } from "@/db/schema/auth-schema";
import { auth } from "@/lib/auth";
import { isAdminRole, type ItaRole } from "@/lib/auth-permissions";
import { logAuditEvent } from "@/lib/audit";
import { sendMail } from "@/lib/mail";
import {
  approverNotificationEmail,
  submissionAdminUrl,
  submissionStatusEmail,
  submissionTrackUrl,
} from "@/lib/mail-templates";
import {
  approverTaskLineText,
  lineNotificationText,
  sendLineMessage,
} from "@/lib/line";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import type { LocalizedText } from "@/types/open-ita";

export type BasicEServiceActionResult =
  | { ok: true; trackingCode: string; submissionId: number }
  | { ok: false; error: string };

async function requireAdmin(): Promise<{
  id: string;
  role: string | null;
} | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  if (!user || !isAdminRole(user.role)) return null;
  return { id: user.id, role: user.role ?? null };
}

/**
 * Whether `actorRole` may act on a step: a `superAdmin` may act on anything;
 * otherwise the step's assigned role (if any) must match the actor's role.
 * Steps without an `approverRole` are unrestricted (any administrator).
 */
function canActOnStep(
  actorRole: string | null,
  step: Pick<BasicEServiceApprovalStepRow, "approverRole"> | null | undefined,
): boolean {
  if (!actorRole || actorRole === "superAdmin") return true;
  if (!step?.approverRole) return true;
  return actorRole === step.approverRole;
}

/** The first admin user id (used as the default approver of new submissions). */
async function firstAdminUserId(): Promise<string | null> {
  const db = getDb();
  const rows = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.role, "superAdmin"))
    .limit(1);
  return rows[0]?.id ?? null;
}

/** `TRK-20260818-9A2F` — date + random base36, uppercase. */
function generateTrackingCode(): string {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomHex = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `TRK-${dateStr}-${randomHex}`;
}

/** Reasonably strict address format check (matches the client-side check). */
const EMAIL_ADDRESS_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Submit-time deliverability check of the applicant's email: format + a DNS
 * MX lookup of the domain (3s timeout). Best-effort — the submission still
 * succeeds on DNS failure (`unknown`), and the real outcome is recorded in
 * `EMAIL_SENT` audit entries when notifications are sent.
 */
async function checkEmailDeliverability(email: string): Promise<BasicEmailCheck> {
  const checkedAt = new Date().toISOString();
  if (!EMAIL_ADDRESS_RE.test(email)) {
    return { status: "invalid", checkedAt, detail: "invalid format" };
  }
  const domain = email.split("@")[1] ?? "";
  try {
    const records = await Promise.race([
      import("node:dns/promises").then((dns) => dns.resolveMx(domain)),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("MX lookup timed out")), 3000),
      ),
    ]);
    return records.length > 0
      ? { status: "ok", checkedAt }
      : { status: "no_mx", checkedAt, detail: "no MX records" };
  } catch (error) {
    return {
      status: "unknown",
      checkedAt,
      detail: error instanceof Error ? error.message : String(error),
    };
  }
}

/**
 * Send the applicant an approve / reject notification (Resend) when their
 * submission has reached a terminal state and an email was captured at
 * submit time. Records an `EMAIL_SENT` per-submission audit entry with the
 * delivery outcome (so the admin screen can show what the applicant
 * received), and never fails the action — a missing `RESEND_API_KEY` only
 * skips delivery.
 */
async function notifyApplicant(
  submissionId: number,
): Promise<"sent" | "skipped" | "failed" | null> {
  const db = getDb();
  const [submission] = await db
    .select()
    .from(basicEServiceSubmissions)
    .where(eq(basicEServiceSubmissions.id, submissionId))
    .limit(1);
  const status =
    submission?.status === "approved" || submission?.status === "rejected"
      ? submission.status
      : null;
  if (!submission || !status || !submission.applicantEmail) return null;

  const [service] = await db
    .select({ title: basicEServices.title })
    .from(basicEServices)
    .where(eq(basicEServices.id, submission.serviceId))
    .limit(1);
  const title = service?.title ?? { th: "e-Service", en: "e-Service" };

  const message = submissionStatusEmail({
    to: submission.applicantEmail,
    trackingCode: submission.trackingCode,
    serviceNameTh: title.th,
    serviceNameEn: title.en,
    status,
    adminResponse: submission.adminResponse,
    trackUrl: submissionTrackUrl(submission.trackingCode),
  });
  const result = await sendMail(message);
  const delivery: "sent" | "skipped" | "failed" = !result.ok
    ? "failed"
    : result.skipped
      ? "skipped"
      : "sent";

  try {
    await db.insert(basicEServiceAuditLogs).values({
      submissionId,
      actorUserId: "system",
      action: "EMAIL_SENT",
      metadata: {
        to: submission.applicantEmail,
        status,
        deliveryStatus: delivery,
        subject: message.subject,
      },
    });
  } catch (error) {
    console.error("Failed to record EMAIL_SENT audit entry:", error);
  }

  // LINE OA push — sent in addition to email when the applicant provided a
  // LINE user ID (LINE is configured via LINE_CHANNEL_ACCESS_TOKEN).
  if (submission.lineUserId) {
    const lineText = lineNotificationText({
      trackingCode: submission.trackingCode,
      serviceNameTh: title.th,
      serviceNameEn: title.en,
      status,
      adminResponse: submission.adminResponse,
      trackUrl: submissionTrackUrl(submission.trackingCode),
    });
    const lineResult = await sendLineMessage(submission.lineUserId, lineText);
    const lineDelivery: "sent" | "skipped" | "failed" = !lineResult.ok
      ? "failed"
      : lineResult.skipped
        ? "skipped"
        : "sent";
    try {
      await db.insert(basicEServiceAuditLogs).values({
        submissionId,
        actorUserId: "system",
        action: "LINE_SENT",
        metadata: {
          to: submission.lineUserId,
          status,
          deliveryStatus: lineDelivery,
        },
      });
    } catch (error) {
      console.error("Failed to record LINE_SENT audit entry:", error);
    }
  }

  return delivery;
}

/**
 * Users a step is routed to: everyone holding the step's `approverRole`;
 * when no role is set, the user the step was assigned to (`approverUserId`);
 * falling back to the first super admin so a notification always has a
 * recipient. Banned users are excluded. Each recipient carries their
 * notification preferences + LINE user id so alerts can be routed to the
 * channels they enabled (see `notifyStepApprover`).
 */
async function stepRecipients(step: BasicEServiceApprovalStepRow) {
  const db = getDb();
  const pick = {
    id: users.id,
    name: users.name,
    email: users.email,
    notificationPrefs: users.notificationPrefs,
    lineUserId: users.lineUserId,
  };
  const role = step.approverRole as ItaRole | null | undefined;
  if (role) {
    const rows = await db
      .select(pick)
      .from(users)
      .where(and(eq(users.role, role), eq(users.banned, false)));
    if (rows.length > 0) return rows;
  }
  const byUser = await db
    .select(pick)
    .from(users)
    .where(
      and(
        eq(users.id, step.approverUserId),
        eq(users.banned, false),
      ),
    )
    .limit(1);
  if (byUser.length > 0) return byUser;
  return db
    .select(pick)
    .from(users)
    .where(and(eq(users.role, "superAdmin"), eq(users.banned, false)))
    .limit(1);
}

/**
 * Notify the approver(s) a pending step is routed to (role-based approver
 * routing). Best-effort like `notifyApplicant`: a missing `RESEND_API_KEY`
 * skips delivery without failing the workflow, and each send is recorded as
 * an `APPROVER_NOTIFIED` per-submission audit entry + the step's
 * `notifiedAt` is stamped so we never re-notify the same step.
 */
async function notifyStepApprover(
  submissionId: number,
  stepOrder: number,
): Promise<"sent" | "skipped" | "failed" | null> {
  const db = getDb();
  const [submission, step] = await Promise.all([
    db
      .select()
      .from(basicEServiceSubmissions)
      .where(eq(basicEServiceSubmissions.id, submissionId))
      .limit(1)
      .then((rows) => rows[0]),
    db
      .select()
      .from(basicEServiceApprovalSteps)
      .where(
        and(
          eq(basicEServiceApprovalSteps.submissionId, submissionId),
          eq(basicEServiceApprovalSteps.stepOrder, stepOrder),
        ),
      )
      .limit(1)
      .then((rows) => rows[0]),
  ]);
  if (!submission || !step) return null;
  if (step.status !== "pending" || step.notifiedAt) return null;
  const [service] = await db
    .select({ title: basicEServices.title })
    .from(basicEServices)
    .where(eq(basicEServices.id, submission.serviceId))
    .limit(1);

  const title = service?.title ?? { th: "e-Service", en: "e-Service" };
  const recipients = await stepRecipients(step);
  const reviewUrl = submissionAdminUrl(submission.id);

  let outcome: "sent" | "skipped" | "failed" = "skipped";
  for (const recipient of recipients) {
    // Channel routing per user preference — null prefs default to both on.
    const prefs = recipient.notificationPrefs ?? { email: true, line: true };

    if (prefs.email) {
      const message = approverNotificationEmail({
        to: recipient.email,
        approverName: recipient.name,
        trackingCode: submission.trackingCode,
        stepNameTh: step.stepName.th,
        stepNameEn: step.stepName.en,
        serviceNameTh: title.th,
        serviceNameEn: title.en,
        applicantName: submission.applicantName,
        reviewUrl,
      });
      const result = await sendMail(message);
      const delivery: "sent" | "skipped" | "failed" = !result.ok
        ? "failed"
        : result.skipped
          ? "skipped"
          : "sent";
      if (delivery === "sent") outcome = "sent";
      else if (delivery === "failed" && outcome === "skipped") outcome = "failed";

      try {
        await db.insert(basicEServiceAuditLogs).values({
          submissionId,
          actorUserId: "system",
          action: "APPROVER_NOTIFIED",
          metadata: {
            to: recipient.email,
            stepOrder,
            role: step.approverRole ?? null,
            deliveryStatus: delivery,
            subject: message.subject,
          },
        });
      } catch (error) {
        console.error("Failed to record APPROVER_NOTIFIED audit entry:", error);
      }
    }

    if (prefs.line && recipient.lineUserId) {
      const lineText = approverTaskLineText({
        trackingCode: submission.trackingCode,
        stepNameTh: step.stepName.th,
        stepNameEn: step.stepName.en,
        serviceNameTh: title.th,
        serviceNameEn: title.en,
        applicantName: submission.applicantName,
        reviewUrl,
      });
      const lineResult = await sendLineMessage(recipient.lineUserId, lineText);
      const lineDelivery: "sent" | "skipped" | "failed" = !lineResult.ok
        ? "failed"
        : lineResult.skipped
          ? "skipped"
          : "sent";
      if (lineDelivery === "sent") outcome = "sent";
      try {
        await db.insert(basicEServiceAuditLogs).values({
          submissionId,
          actorUserId: "system",
          action: "APPROVER_LINE_SENT",
          metadata: {
            to: recipient.lineUserId,
            stepOrder,
            role: step.approverRole ?? null,
            deliveryStatus: lineDelivery,
          },
        });
      } catch (error) {
        console.error("Failed to record APPROVER_LINE_SENT audit entry:", error);
      }
    }
  }

  // Stamp the step so the next workflow turn doesn't re-notify.
  try {
    await db
      .update(basicEServiceApprovalSteps)
      .set({ notifiedAt: new Date() })
      .where(eq(basicEServiceApprovalSteps.id, step.id));
  } catch (error) {
    console.error("Failed to stamp step notifiedAt:", error);
  }

  return outcome;
}

/** Demo digital-signature hash — a real integration would use a PKI signing service. */
function demoSignatureHash(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().replace(/-/g, "");
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/**
 * Public submission endpoint for a basic e-service. Creates the submission
 * with a fresh tracking code (retried on the rare unique collision), opens
 * the approval workflow and writes both audit trails atomically.
 */
export async function submitBasicEService(input: {
  serviceCode: string;
  formData: Record<string, unknown>;
  applicantName: string;
  applicantPhone: string;
  applicantEmail?: string;
  /** LINE user ID — when set, results are also pushed via LINE OA. */
  lineUserId?: string;
  /** Optional multi-step approval flow; defaults to one review step. */
  initialApprovers?: Array<{
    userId: string;
    stepName: LocalizedText;
    /** Role the step is routed to (role-based approver routing). */
    role?: string;
  }>;
  /** Honeypot value — must be empty for a real user. */
  honeypot?: string;
  /** Client timestamp (ms since epoch) when the form was rendered. */
  renderedAt?: number;
  /** User's answer to the math CAPTCHA. */
  captchaAnswer?: number;
  /** The math challenge seed (two operands + operator) echoed back. */
  captchaSeed?: string;
}): Promise<BasicEServiceActionResult> {
  try {
    // ── Anti-bot: rate limiting (per-IP, 5 submissions / minute) ─────
    // Note: in a server action the IP comes from the forwarded header;
    // getClientIp handles the proxy header fallback.
    const ip = "public"; // server actions don't expose Request — use a
    // scoped key; the real IP is logged via headers() below.
    try {
      const hdrs = await headers();
      const fwd = hdrs.get("x-forwarded-for");
      const realIp = fwd ? fwd.split(",")[0]?.trim() ?? "unknown" : "unknown";
      const rl = rateLimit(`eservice:submit:${realIp}`, {
        windowMs: 60_000,
        max: 5,
      });
      if (!rl.ok) {
        return {
          ok: false,
          error: "ส่งคำร้องเร็วเกินไป กรุณารอสักครู่ (too many requests — please wait)",
        };
      }
    } catch {
      // If headers() fails (e.g. edge runtime), skip rate limiting.
    }

    // ── Anti-bot: honeypot (hidden field — bots fill it) ──────────────
    if (input.honeypot && input.honeypot.length > 0) {
      return { ok: false, error: "Bot detected" };
    }

    // ── Anti-bot: time-gate (reject if submitted in < 3 seconds) ──────
    if (input.renderedAt) {
      const elapsed = Date.now() - input.renderedAt;
      if (elapsed < 3_000) {
        return {
          ok: false,
          error: "กรุณากรอกข้อมูลให้ครบถ้วนก่อนส่ง (please fill in the form before submitting)",
        };
      }
    }

    // ── Anti-bot: math CAPTCHA verification ───────────────────────────
    if (input.captchaSeed !== undefined && input.captchaAnswer !== undefined) {
      try {
        const decoded = Buffer.from(input.captchaSeed, "base64url").toString();
        const parts = decoded.split(":");
        if (parts.length === 3) {
          const a = parseInt(parts[0], 10);
          const op = parts[1];
          const b = parseInt(parts[2], 10);
          let expected: number;
          if (op === "+") expected = a + b;
          else if (op === "-") expected = a - b;
          else if (op === "*") expected = a * b;
          else expected = NaN;
          if (input.captchaAnswer !== expected) {
            return {
              ok: false,
              error: "รหัสตรวจสอบไม่ถูกต้อง (invalid CAPTCHA answer)",
            };
          }
        }
      } catch {
        return {
          ok: false,
          error: "รหัสตรวจสอบไม่ถูกต้อง (invalid CAPTCHA)",
        };
      }
    }

    const name = input.applicantName.trim();
    const phone = input.applicantPhone.trim();
    if (!name) {
      return { ok: false, error: "กรุณาระบุชื่อผู้ยื่นคำร้อง (applicant name is required)" };
    }
    if (!phone) {
      return { ok: false, error: "กรุณาระบุเบอร์โทรติดต่อ (applicant phone is required)" };
    }
    const email = input.applicantEmail?.trim();
    if (email && !EMAIL_ADDRESS_RE.test(email)) {
      return {
        ok: false,
        error: "รูปแบบอีเมลไม่ถูกต้อง (invalid email address)",
      };
    }
    const lineUserId = input.lineUserId?.trim() || null;
    // Submit-time deliverability check — surfaced as a badge in the admin
    // review screen before the applicant is notified.
    const emailCheck = email ? await checkEmailDeliverability(email) : null;

    const db = getDb();
    const [service] = await db
      .select({ id: basicEServices.id })
      .from(basicEServices)
      .where(eq(basicEServices.serviceCode, input.serviceCode))
      .limit(1);
    if (!service) {
      return { ok: false, error: `Unknown basic e-service "${input.serviceCode}"` };
    }

    // Default approver: first super admin; fall back to a placeholder when a
    // DB has no admin yet (the step still exists so the workflow is visible).
    const approverUserId =
      input.initialApprovers?.[0]?.userId ?? (await firstAdminUserId()) ?? "admin";

    const stepsToInsert =
      input.initialApprovers && input.initialApprovers.length > 0
        ? input.initialApprovers.map((approver, index) => ({
            stepOrder: index + 1,
            stepName: approver.stepName,
            approverUserId: approver.userId,
            approverRole: approver.role ?? null,
          }))
        : [
            {
              stepOrder: 1,
              stepName: {
                th: "ตรวจสอบเอกสารและอนุมัติคำร้อง",
                en: "Review documents & approve the request",
              } satisfies LocalizedText,
              approverUserId,
              approverRole: null,
            },
          ];

    // Tracking codes are random 16-char strings — retry (rarely) on collision.
    let result: { ok: true; trackingCode: string; submissionId: number } | null =
      null;
    for (let attempt = 0; attempt < 3 && !result; attempt += 1) {
      const trackingCode = generateTrackingCode();
      try {
        result = await db.transaction(async (tx) => {
          const [submission] = await tx
            .insert(basicEServiceSubmissions)
            .values({
              trackingCode,
              serviceId: service.id,
              formData: input.formData,
              attachments: [],
              status: "pending",
              currentStepOrder: 1,
              applicantName: name,
              applicantPhone: phone,
              applicantEmail: email || null,
              emailCheck,
              lineUserId,
              submittedAt: new Date(),
            })
            .returning();

          await tx.insert(basicEServiceApprovalSteps).values(
            stepsToInsert.map((step) => ({
              submissionId: submission.id,
              stepOrder: step.stepOrder,
              stepName: step.stepName,
              approverUserId: step.approverUserId,
              approverRole: step.approverRole,
              status: "pending" as const,
            })),
          );

          await tx.insert(basicEServiceAuditLogs).values({
            submissionId: submission.id,
            actorUserId: name,
            action: "SUBMIT",
            metadata: {
              trackingCode,
              serviceCode: input.serviceCode,
              emailCheck: emailCheck?.status ?? null,
            },
          });

          return { ok: true as const, trackingCode, submissionId: submission.id };
        });
      } catch (error) {
        // Unique-violation on `tracking_code` → retry with a fresh code.
        const message = error instanceof Error ? error.message : String(error);
        if (!message.includes("basic_e_sub_tracking_idx")) throw error;
      }
    }

    if (!result) {
      return { ok: false, error: "Failed to issue a tracking code — try again" };
    }

    // Unified compliance trail (surfaces in /admin/audit-logs).
    await logAuditEvent({
      module: "E_SERVICE",
      action: "SUBMIT",
      entityId: result.trackingCode,
      actorUserId: "public",
      metadata: { serviceCode: input.serviceCode, submissionId: result.submissionId },
    });

    // Role-based approver routing: email the step-1 approver that a
    // submission awaits their action (best-effort, never fails the submit).
    await notifyStepApprover(result.submissionId, 1);

    return result;
  } catch (error) {
    console.error("Failed to submit basic e-service:", error);
    return { ok: false, error: "Database transaction failed" };
  }
}

export interface ApproveAndSignStepInput {
  submissionId: number;
  stepOrder: number;
  remarks?: string;
  signatureUrl?: string;
  /** PKI / digital-signature hash — required for an approval with signature. */
  digitalSignatureHash?: string;
  ipAddress?: string;
}

/**
 * Admin: approve one workflow step and record the digital signature. When
 * the final step resolves, the submission closes (`approved` + `completedAt`);
 * otherwise it moves to `in_review` and advances `currentStepOrder`.
 */
export async function approveAndSignStep(
  input: ApproveAndSignStepInput,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const actor = await requireAdmin();
    if (!actor) {
      return { ok: false, error: "Unauthorized — admin session required" };
    }

    const db = getDb();
    const nextStepOrder = await db.transaction(async (tx) => {
      // 0. Role-based routing guard: the actor must hold the step's assigned
      // role (or be a superAdmin) to act on it.
      const [stepRow] = await tx
        .select({ approverRole: basicEServiceApprovalSteps.approverRole })
        .from(basicEServiceApprovalSteps)
        .where(
          and(
            eq(basicEServiceApprovalSteps.submissionId, input.submissionId),
            eq(basicEServiceApprovalSteps.stepOrder, input.stepOrder),
          ),
        )
        .limit(1);
      if (!stepRow || !canActOnStep(actor.role, stepRow)) {
        throw new Error(
          "Not authorized for this step — it is routed to a different role",
        );
      }

      // 1. Approve the step (guard: step must be pending). The acting user
      // is recorded as the signer on the step.
      const [updated] = await tx
        .update(basicEServiceApprovalSteps)
        .set({
          status: "approved",
          approverUserId: actor.id,
          remarks: input.remarks,
          signatureUrl: input.signatureUrl,
          digitalSignatureHash: input.digitalSignatureHash,
          actionTakenAt: new Date(),
        })
        .where(
          and(
            eq(basicEServiceApprovalSteps.submissionId, input.submissionId),
            eq(basicEServiceApprovalSteps.stepOrder, input.stepOrder),
            eq(basicEServiceApprovalSteps.status, "pending"),
          ),
        )
        .returning({ id: basicEServiceApprovalSteps.id });

      if (!updated) {
        throw new Error("Approval step not found or already resolved");
      }

      // 2. Advance / close the submission based on remaining steps.
      const steps = await tx.query.basicEServiceApprovalSteps.findMany({
        where: eq(
          basicEServiceApprovalSteps.submissionId,
          input.submissionId,
        ),
      });
      const hasNextStep = steps.some(
        (step) => step.stepOrder > input.stepOrder && step.status === "pending",
      );

      let nextOrder: number | null = null;
      if (hasNextStep) {
        nextOrder =
          Math.min(
            ...steps
              .filter(
                (step) =>
                  step.stepOrder > input.stepOrder && step.status === "pending",
              )
              .map((step) => step.stepOrder),
          );
        await tx
          .update(basicEServiceSubmissions)
          .set({ status: "in_review", currentStepOrder: nextOrder, updatedAt: new Date() })
          .where(eq(basicEServiceSubmissions.id, input.submissionId));
      } else {
        await tx
          .update(basicEServiceSubmissions)
          .set({
            status: "approved",
            adminResponse: input.remarks ?? null,
            completedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(basicEServiceSubmissions.id, input.submissionId));
      }

      // 3. Audit trails.
      await tx.insert(basicEServiceAuditLogs).values({
        submissionId: input.submissionId,
        actorUserId: actor.id,
        action: "APPROVE_AND_SIGN",
        ipAddress: input.ipAddress,
        metadata: {
          stepOrder: input.stepOrder,
          hasDigitalSignature: Boolean(input.digitalSignatureHash),
        },
      });

      return nextOrder;
    });

    // Role-based routing: when the workflow advanced, notify the approver of
    // the next pending step. Best-effort — never fails the approval.
    if (nextStepOrder !== null && nextStepOrder !== undefined) {
      await notifyStepApprover(input.submissionId, nextStepOrder);
    }

    // Notify the applicant once the submission reaches a terminal state
    // (final step approved). A missing RESEND_API_KEY skips delivery without
    // failing the approval.
    const emailDelivery = await notifyApplicant(input.submissionId);

    await logAuditEvent({
      module: "E_SERVICE",
      action: "APPROVE",
      entityId: String(input.submissionId),
      actorUserId: actor.id,
      metadata: {
        stepOrder: input.stepOrder,
        hasDigitalSignature: Boolean(input.digitalSignatureHash),
        emailDelivery,
      },
    });

    return { ok: true };
  } catch (error) {
    console.error("Failed to approve and sign step:", error);
    return { ok: false, error: "Approval transaction failed" };
  }
}

/**
 * Admin: reject the submission at the current step — the step becomes
 * `rejected` and the submission closes as `rejected`.
 */
export async function rejectSubmission(input: {
  submissionId: number;
  stepOrder: number;
  remarks?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const actor = await requireAdmin();
    if (!actor) {
      return { ok: false, error: "Unauthorized — admin session required" };
    }
    const actorUserId = actor.id;
    const actorRole = actor.role;

    const db = getDb();
    await db.transaction(async (tx) => {
      // Role-based routing guard (same policy as approve).
      const [stepRow] = await tx
        .select({ approverRole: basicEServiceApprovalSteps.approverRole })
        .from(basicEServiceApprovalSteps)
        .where(
          and(
            eq(basicEServiceApprovalSteps.submissionId, input.submissionId),
            eq(basicEServiceApprovalSteps.stepOrder, input.stepOrder),
          ),
        )
        .limit(1);
      if (!stepRow || !canActOnStep(actorRole, stepRow)) {
        throw new Error(
          "Not authorized for this step — it is routed to a different role",
        );
      }

      await tx
        .update(basicEServiceApprovalSteps)
        .set({
          status: "rejected",
          approverUserId: actorUserId,
          remarks: input.remarks,
          actionTakenAt: new Date(),
        })
        .where(
          and(
            eq(basicEServiceApprovalSteps.submissionId, input.submissionId),
            eq(basicEServiceApprovalSteps.stepOrder, input.stepOrder),
            eq(basicEServiceApprovalSteps.status, "pending"),
          ),
        );
      await tx
        .update(basicEServiceSubmissions)
        .set({
          status: "rejected",
          adminResponse: input.remarks ?? null,
          completedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(basicEServiceSubmissions.id, input.submissionId));
      await tx.insert(basicEServiceAuditLogs).values({
        submissionId: input.submissionId,
        actorUserId,
        action: "REJECT",
        metadata: { stepOrder: input.stepOrder, remarks: input.remarks },
      });
    });

    const emailDelivery = await notifyApplicant(input.submissionId);

    await logAuditEvent({
      module: "E_SERVICE",
      action: "REJECT",
      entityId: String(input.submissionId),
      actorUserId,
      metadata: { stepOrder: input.stepOrder, emailDelivery },
    });

    return { ok: true };
  } catch (error) {
    console.error("Failed to reject submission:", error);
    return { ok: false, error: "Rejection transaction failed" };
  }
}

/**
 * Admin: approve every open submission in one pass — each pending step is
 * approved + digitally signed in step order (reusing `approveAndSignStep`,
 * so per-step audit entries are written), and each submission that reaches
 * `approved` notifies its applicant by email. Returns the number of
 * submissions closed.
 */
export async function approveAllPendingSubmissions(): Promise<
  | { ok: true; approved: number }
  | { ok: false; error: string }
> {
  const actor = await requireAdmin();
  if (!actor) {
    return { ok: false, error: "Unauthorized — admin session required" };
  }

  const db = getDb();
  try {
    const open = await db
      .select({ id: basicEServiceSubmissions.id })
      .from(basicEServiceSubmissions)
      .where(
        or(
          eq(basicEServiceSubmissions.status, "pending"),
          eq(basicEServiceSubmissions.status, "in_review"),
        ),
      );

    let approved = 0;
    for (const submission of open) {
      // Role-based routing: only steps the actor is authorized for are
      // approved — steps routed to another role are left for that approver.
      const pendingSteps = await db
        .select({
          stepOrder: basicEServiceApprovalSteps.stepOrder,
          approverRole: basicEServiceApprovalSteps.approverRole,
        })
        .from(basicEServiceApprovalSteps)
        .where(
          and(
            eq(basicEServiceApprovalSteps.submissionId, submission.id),
            eq(basicEServiceApprovalSteps.status, "pending"),
          ),
        )
        .orderBy(basicEServiceApprovalSteps.stepOrder);

      // Steps must resolve in order — stop at the first step this actor
      // cannot sign (the submission stays open for its assigned approver).
      const actionable = [];
      for (const step of pendingSteps) {
        if (!canActOnStep(actor.role, step)) break;
        actionable.push(step.stepOrder);
      }
      if (actionable.length === 0) continue;

      for (const stepOrder of actionable) {
        const result = await approveAndSignStep({
          submissionId: submission.id,
          stepOrder,
          digitalSignatureHash: demoSignatureHash(),
        });
        if (!result.ok) {
          throw new Error(`Approve step ${stepOrder} failed: ${result.error}`);
        }
      }
      approved += 1;
    }

    return { ok: true, approved };
  } catch (error) {
    console.error("Failed to approve all pending submissions:", error);
    return { ok: false, error: "Batch approval failed" };
  }
}

/**
 * Public tracking lookup by `trackingCode` — returns the submission, its
 * service, the approval steps and the audit trail (for the /eservices/track
 * page). `null` when the code matches nothing.
 */
export async function getSubmissionByTrackingCode(trackingCode: string) {
  const code = trackingCode.trim().toUpperCase();
  if (!code) return null;
  const db = getDb();
  try {
    const [submission] = await db
      .select()
      .from(basicEServiceSubmissions)
      .where(eq(basicEServiceSubmissions.trackingCode, code))
      .limit(1);
    if (!submission) return null;

    const [service, steps, auditLogs] = await Promise.all([
      db
        .select()
        .from(basicEServices)
        .where(eq(basicEServices.id, submission.serviceId))
        .limit(1)
        .then((rows) => rows[0]),
      db
        .select()
        .from(basicEServiceApprovalSteps)
        .where(eq(basicEServiceApprovalSteps.submissionId, submission.id))
        .orderBy(basicEServiceApprovalSteps.stepOrder),
      db
        .select()
        .from(basicEServiceAuditLogs)
        .where(eq(basicEServiceAuditLogs.submissionId, submission.id))
        .orderBy(basicEServiceAuditLogs.createdAt),
    ]);

    return { submission, service, steps, auditLogs };
  } catch (error) {
    console.error("tracking lookup failed:", error);
    return null;
  }
}

/**
 * Public "my submissions" lookup — returns every submission captured under
 * the given email (case-insensitive), newest first, with the service and the
 * currently pending step (for the /eservices/my page). `null` for an
 * invalid/missing address; an empty array means no submissions were found.
 */
export async function getSubmissionsByApplicantEmail(
  email: string,
): Promise<
  | null
  | Array<{
      submission: typeof basicEServiceSubmissions.$inferSelect;
      service: { title: LocalizedText; serviceCode: string } | null;
      currentStep: {
        stepName: LocalizedText;
        status: string;
        stepOrder: number;
      } | null;
    }>
> {
  const address = email.trim().toLowerCase();
  if (!EMAIL_ADDRESS_RE.test(address)) return null;

  const db = getDb();
  try {
    const rows = await db
      .select({
        submission: basicEServiceSubmissions,
        serviceCode: basicEServices.serviceCode,
        serviceTitle: basicEServices.title,
      })
      .from(basicEServiceSubmissions)
      .innerJoin(
        basicEServices,
        eq(basicEServices.id, basicEServiceSubmissions.serviceId),
      )
      .where(ilike(basicEServiceSubmissions.applicantEmail, address))
      .orderBy(desc(basicEServiceSubmissions.submittedAt));

    const submissionIds = rows.map((row) => row.submission.id);
    const steps =
      submissionIds.length > 0
        ? await db
            .select()
            .from(basicEServiceApprovalSteps)
            .where(inArray(basicEServiceApprovalSteps.submissionId, submissionIds))
            .orderBy(
              basicEServiceApprovalSteps.submissionId,
              basicEServiceApprovalSteps.stepOrder,
            )
        : [];
    const stepBySubmission = new Map<number, (typeof steps)[number]>();
    for (const step of steps) {
      if (step.status === "pending" && !stepBySubmission.has(step.submissionId)) {
        stepBySubmission.set(step.submissionId, step);
      }
    }

    return rows.map(({ submission, serviceCode, serviceTitle }) => ({
      submission,
      service: { title: serviceTitle, serviceCode },
      currentStep: stepBySubmission.get(submission.id) ?? null,
    }));
  } catch (error) {
    console.error("my-submissions lookup failed:", error);
    return null;
  }
}
