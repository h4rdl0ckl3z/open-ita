/**
 * OpenITA — Email templates.
 *
 * Bilingual (ไทย + English) transactional messages sent through the Resend
 * mailer (`src/lib/mail.ts`). Used by:
 *
 * - the basic e-service submission flow — approve / reject notifications to
 *   the applicant's email (captured at submit time); the applicant's locale
 *   isn't stored, so the body carries both languages;
 * - Better Auth — password-reset and email-verification messages (the `url`
 *   is the signed link Better Auth generates).
 *
 * Absolute links are built from `MAIL_SITE_URL` (prod) → `BETTER_AUTH_URL`
 * (dev) → `SITE_CONFIG.siteUrl` so links work outside the request context.
 *
 * Note: deliberately not marked `server-only` — this module is imported by
 * the `db:seed` chain (seed → auth → mail-templates), which runs under plain
 * tsx where Next's built-in `server-only` alias isn't available.
 */
import { SITE_CONFIG } from "@/lib/config";
import { escapeHtml, type MailMessage } from "@/lib/mail";

const SITE_ORIGIN =
  process.env.MAIL_SITE_URL ?? process.env.BETTER_AUTH_URL ?? SITE_CONFIG.siteUrl;

/** Shared email scaffold: org header + bilingual body + footer. */
function layout(
  subject: string,
  bodyHtml: string,
): { html: string; text: string } {
  const orgName = SITE_CONFIG.orgName.th;
  const plainText = bodyHtml
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

  return {
    html: `<!doctype html>
<html lang="th">
  <body style="margin:0;padding:0;background:#f4f4f5;font-family:-apple-system,'Segoe UI',Roboto,'Noto Sans Thai',sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:24px 0;">
      <tr><td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e4e4e7;">
          <tr>
            <td style="background:#14532d;padding:20px 28px;">
              <p style="margin:0;color:#ffffff;font-size:18px;font-weight:700;">${escapeHtml(orgName)}</p>
              <p style="margin:2px 0 0;color:#bbf7d0;font-size:12px;">${escapeHtml(SITE_CONFIG.orgName.en)}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;font-size:15px;line-height:1.7;color:#18181b;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px;border-top:1px solid #e4e4e7;font-size:12px;color:#71717a;">
              ${escapeHtml(subject)} · ${escapeHtml(SITE_CONFIG.contact.email)} · ${escapeHtml(SITE_CONFIG.contact.phone)}
            </td>
          </tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`,
    text: `${orgName} — ${SITE_CONFIG.orgName.en}\n\n${plainText}\n\n${subject}\n${SITE_CONFIG.contact.email} · ${SITE_CONFIG.contact.phone}`,
  };
}

/** Absolute tracking URL — the /eservices/track page reads `?code=`. */
export function submissionTrackUrl(trackingCode: string): string {
  return `${SITE_ORIGIN}/th/eservices/track?code=${encodeURIComponent(trackingCode)}`;
}

/** Absolute admin review URL for a submission (`/admin/eservices/submissions/[id]`). */
export function submissionAdminUrl(submissionId: number): string {
  return `${SITE_ORIGIN}/th/admin/eservices/submissions/${submissionId}`;
}

/**
 * Approve / reject notification sent to the applicant's email after a basic
 * e-service submission reaches a terminal state.
 */
export function submissionStatusEmail(input: {
  to: string;
  trackingCode: string;
  serviceNameTh: string;
  serviceNameEn: string;
  status: "approved" | "rejected";
  adminResponse?: string | null;
  trackUrl: string;
}): MailMessage {
  const { to, trackingCode, serviceNameTh, serviceNameEn, status, adminResponse, trackUrl } =
    input;
  const approved = status === "approved";

  const subject = approved
    ? `[OpenITA] คำร้อง ${trackingCode} ได้รับการอนุมัติแล้ว / approved`
    : `[OpenITA] คำร้อง ${trackingCode} ไม่อนุมัติ / rejected`;

  const statusTh = approved
    ? "ผลการพิจารณา: **อนุมัติแล้ว** ✅"
    : "ผลการพิจารณา: **ไม่อนุมัติ** ❌";
  const statusEn = approved
    ? "Result: **Approved** ✅"
    : "Result: **Rejected** ❌";

  const bodyHtml = `
    <p style="margin:0 0 16px;"><strong>เรื่อง / Subject:</strong> การแจ้งผลการพิจารณาคำร้อง ${escapeHtml(trackingCode)}<br>
    <span style="color:#71717a;">Application status update for ${escapeHtml(trackingCode)}</span></p>

    <p style="margin:0 0 8px;"><strong>คำร้อง / Request:</strong> ${escapeHtml(trackingCode)}</p>
    <p style="margin:0 0 8px;"><strong>บริการ / Service:</strong> ${escapeHtml(serviceNameTh)}<br>
    <span style="color:#71717a;">${escapeHtml(serviceNameEn)}</span></p>

    <p style="margin:0 0 8px;">${statusTh}<br><span style="color:#71717a;">${statusEn}</span></p>

    ${
      adminResponse
        ? `<p style="margin:0 0 8px;"><strong>ข้อความจากเจ้าหน้าที่ / Staff remarks:</strong><br>${escapeHtml(adminResponse)}</p>`
        : ""
    }

    <p style="margin:16px 0 0;">
      <a href="${escapeHtml(trackUrl)}" style="display:inline-block;background:#14532d;color:#ffffff;text-decoration:none;padding:10px 20px;border-radius:9999px;font-size:14px;font-weight:600;">
        ติดตามสถานะคำร้อง / Track your request
      </a>
    </p>
    <p style="margin:8px 0 0;font-size:12px;color:#71717a;">${escapeHtml(trackUrl)}</p>
  `;

  return { to, subject, ...layout(subject, bodyHtml) };
}

/**
 * Notification sent to the staff member a basic e-service approval step is
 * routed to (role-based approver routing) — tells them a step awaits their
 * action and links to the admin review screen.
 */
export function approverNotificationEmail(input: {
  to: string;
  approverName?: string | null;
  trackingCode: string;
  stepNameTh: string;
  stepNameEn: string;
  serviceNameTh: string;
  serviceNameEn: string;
  applicantName: string;
  reviewUrl: string;
}): MailMessage {
  const {
    to,
    approverName,
    trackingCode,
    stepNameTh,
    stepNameEn,
    serviceNameTh,
    serviceNameEn,
    applicantName,
    reviewUrl,
  } = input;

  const subject = `[OpenITA] มีคำร้องรอการพิจารณา ${trackingCode} / awaiting your approval`;
  const greeting = approverName ? `เรียน คุณ${approverName}` : "เรียนเจ้าหน้าที่ผู้มีอำนาจอนุมัติ";
  const greetingEn = approverName ? `Dear ${approverName}` : "Dear authorized officer";

  const bodyHtml = `
    <p style="margin:0 0 16px;"><strong>${escapeHtml(greeting)}</strong><br>
    <span style="color:#71717a;">${escapeHtml(greetingEn)}</span></p>

    <p style="margin:0 0 8px;">มีคำร้องใหม่รอการพิจารณาในขั้นตอนที่ได้รับมอบหมายของคุณ</p>
    <p style="margin:0 0 16px;color:#71717a;">A new submission is awaiting your approval in an assigned step.</p>

    <p style="margin:0 0 8px;"><strong>รหัสติดตาม / Tracking code:</strong> ${escapeHtml(trackingCode)}</p>
    <p style="margin:0 0 8px;"><strong>บริการ / Service:</strong> ${escapeHtml(serviceNameTh)}<br>
    <span style="color:#71717a;">${escapeHtml(serviceNameEn)}</span></p>
    <p style="margin:0 0 8px;"><strong>ขั้นตอน / Step:</strong> ${escapeHtml(stepNameTh)}<br>
    <span style="color:#71717a;">${escapeHtml(stepNameEn)}</span></p>
    <p style="margin:0 0 8px;"><strong>ผู้ยื่นคำร้อง / Applicant:</strong> ${escapeHtml(applicantName)}</p>

    <p style="margin:16px 0 0;">
      <a href="${escapeHtml(reviewUrl)}" style="display:inline-block;background:#14532d;color:#ffffff;text-decoration:none;padding:10px 20px;border-radius:9999px;font-size:14px;font-weight:600;">
        เปิดหน้าตรวจสอบคำร้อง / Open the review page
      </a>
    </p>
    <p style="margin:8px 0 0;font-size:12px;color:#71717a;">${escapeHtml(reviewUrl)}</p>
  `;

  return { to, subject, ...layout(subject, bodyHtml) };
}

/** Better Auth — password-reset message (`url` is the signed reset link). */
export function passwordResetEmail({ to, url }: { to: string; url: string }): MailMessage {
  const subject = "[OpenITA] รีเซ็ตรหัสผ่าน / Reset your password";
  const bodyHtml = `
    <p style="margin:0 0 16px;"><strong>รีเซ็ตรหัสผ่าน / Reset your password</strong></p>
    <p style="margin:0 0 8px;">เราได้รับคำขอรีเซ็ตรหัสผ่านสำหรับบัญชีของคุณ — คลิกปุ่มด้านล่างเพื่อตั้งรหัสผ่านใหม่ (ลิงก์ใช้ได้ 1 ชั่วโมง)</p>
    <p style="margin:0 0 16px;color:#71717a;">We received a request to reset the password for your account — click below to set a new one (the link expires in 1 hour).</p>
    <p style="margin:0 0 8px;">
      <a href="${escapeHtml(url)}" style="display:inline-block;background:#14532d;color:#ffffff;text-decoration:none;padding:10px 20px;border-radius:9999px;font-size:14px;font-weight:600;">
        ตั้งรหัสผ่านใหม่ / Reset password
      </a>
    </p>
    <p style="margin:8px 0 0;font-size:12px;color:#71717a;">${escapeHtml(url)}</p>
    <p style="margin:16px 0 0;font-size:12px;color:#71717a;">หากไม่ได้ขอรีเซ็ตรหัสผ่าน คุณสามารถเพิกเฉยต่ออีเมลนี้ได้ / If you didn't request this, you can safely ignore this email.</p>
  `;
  return { to, subject, ...layout(subject, bodyHtml) };
}

/** Better Auth — email-verification message (`url` is the signed verify link). */
export function verificationEmail({ to, url }: { to: string; url: string }): MailMessage {
  const subject = "[OpenITA] ยืนยันอีเมล / Verify your email";
  const bodyHtml = `
    <p style="margin:0 0 16px;"><strong>ยืนยันอีเมลของคุณ / Verify your email</strong></p>
    <p style="margin:0 0 8px;">ขอบคุณที่ลงทะเบียน — คลิกปุ่มด้านล่างเพื่อยืนยันอีเมลและเปิดใช้งานบัญชีของคุณ</p>
    <p style="margin:0 0 16px;color:#71717a;">Thanks for signing up — click below to verify your email and activate your account.</p>
    <p style="margin:0 0 8px;">
      <a href="${escapeHtml(url)}" style="display:inline-block;background:#14532d;color:#ffffff;text-decoration:none;padding:10px 20px;border-radius:9999px;font-size:14px;font-weight:600;">
        ยืนยันอีเมล / Verify email
      </a>
    </p>
    <p style="margin:8px 0 0;font-size:12px;color:#71717a;">${escapeHtml(url)}</p>
  `;
  return { to, subject, ...layout(subject, bodyHtml) };
}
