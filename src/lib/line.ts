/**
 * OpenITA — LINE Messaging API sender (LINE OA / chat notifications).
 *
 * Pushes a plain-text message to a user's chat with the organization's LINE
 * Official Account via the Messaging API `push` endpoint. The recipient's
 * LINE user ID is captured on the application form (`lineUserId`), and the
 * channel access token comes from `LINE_CHANNEL_ACCESS_TOKEN`.
 *
 * Like `src/lib/mail.ts`, the sender is deliberately dependency-free
 * (fetch) and **skips gracefully** when the token is missing — notification
 * calls never fail the underlying workflow because LINE is not configured.
 */
export type LineSendResult = { ok: boolean; skipped?: boolean };

const LINE_PUSH_URL = "https://api.line.me/v2/bot/message/push";

/** Thai fallback used for the system-facing logs when no token is set. */
export function lineNotificationText(input: {
  trackingCode: string;
  serviceNameTh: string;
  serviceNameEn: string;
  status: "approved" | "rejected";
  adminResponse?: string | null;
  trackUrl: string;
}): string {
  const { trackingCode, serviceNameTh, serviceNameEn, status, adminResponse, trackUrl } =
    input;
  const approved = status === "approved";
  const header = approved
    ? `✅ ผลการพิจารณา: อนุมัติแล้ว\nResult: Approved`
    : `❌ ผลการพิจารณา: ไม่อนุมัติ\nResult: Rejected`;
  const lines = [
    `[OpenITA] คำร้อง ${trackingCode}`,
    header,
    `บริการ / Service: ${serviceNameTh} (${serviceNameEn})`,
    adminResponse ? `ข้อความจากเจ้าหน้าที่ / Staff remarks: ${adminResponse}` : "",
    `ติดตามสถานะ / Track: ${trackUrl}`,
  ].filter(Boolean);
  return lines.join("\n");
}

/** LINE alert text for a staff member whose approval step awaits them. */
export function approverTaskLineText(input: {
  trackingCode: string;
  stepNameTh: string;
  stepNameEn: string;
  serviceNameTh: string;
  serviceNameEn: string;
  applicantName: string;
  reviewUrl: string;
}): string {
  const {
    trackingCode,
    stepNameTh,
    stepNameEn,
    serviceNameTh,
    serviceNameEn,
    applicantName,
    reviewUrl,
  } = input;
  return [
    `[OpenITA] มีคำร้องรอการพิจารณา ${trackingCode}`,
    `New submission awaiting your approval: ${trackingCode}`,
    `บริการ / Service: ${serviceNameTh} (${serviceNameEn})`,
    `ขั้นตอน / Step: ${stepNameTh} (${stepNameEn})`,
    `ผู้ยื่นคำร้อง / Applicant: ${applicantName}`,
    `เปิดหน้าตรวจสอบ / Review: ${reviewUrl}`,
  ].join("\n");
}

/**
 * Push a text message to one LINE user. Returns `{ ok: true, skipped: true }`
 * when `LINE_CHANNEL_ACCESS_TOKEN` is unset (LINE not configured), so
 * callers can record a "skipped" delivery without failing the workflow.
 */
export async function sendLineMessage(
  to: string,
  text: string,
): Promise<LineSendResult> {
  const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  if (!token) {
    console.warn(
      "[line] LINE_CHANNEL_ACCESS_TOKEN is not set — skipping LINE notification",
    );
    return { ok: true, skipped: true };
  }
  try {
    const response = await Promise.race([
      fetch(LINE_PUSH_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          to,
          messages: [{ type: "text", text }],
        }),
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("LINE push timed out")), 3000),
      ),
    ]);
    if (!response.ok) {
      const body = await response.text().catch(() => "");
      console.error(`[line] push failed (${response.status}):`, body.slice(0, 300));
      return { ok: false };
    }
    return { ok: true };
  } catch (error) {
    console.error("[line] push error:", error instanceof Error ? error.message : error);
    return { ok: false };
  }
}
