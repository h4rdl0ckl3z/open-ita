/**
 * OpenITA — Resend mailer.
 *
 * Sends transactional email through Resend's HTTP API
 * (https://api.resend.com/emails) with a plain `fetch` — no SDK dependency.
 *
 * - `RESEND_API_KEY` (env) — the API key; when unset the mailer **skips**
 *   sending and logs the message instead, so dev / demo environments keep
 *   working without an account (approval flows must never fail on mail).
 * - `MAIL_FROM` (env) — sender address; defaults to the organisation's
 *   no-reply address. A verified domain in the Resend account is required
 *   for real delivery.
 *
 * Used by the basic e-service submission flow (approve/reject notifications)
 * and by Better Auth's password-reset / email-verification callbacks.
 *
 * Note: deliberately not marked `server-only` — the module sits in the
 * `db:seed` import chain (seed → auth → mail), which runs under plain tsx
 * where Next's built-in `server-only` alias isn't available.
 */
const RESEND_API_URL = "https://api.resend.com/emails";

export type MailMessage = {
  to: string;
  subject: string;
  html: string;
  /** Plain-text fallback for clients without HTML rendering. */
  text?: string;
};

export type MailResult =
  | { ok: true; skipped?: boolean }
  | { ok: false; error: string };

/** Escape HTML in dynamic strings (applicant names, remarks, …). */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Send one transactional email via Resend. Never throws — failures are
 * logged and reported in the result so callers can record them in audit
 * trails without breaking the primary flow.
 */
export async function sendMail(message: MailMessage): Promise<MailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM ?? "OpenITA <no-reply@thungsuk.go.th>";

  if (!apiKey) {
    // Demo/dev mode without an account: log the message so the flow is
    // observable, and skip delivery.
    console.warn(
      `[mail] RESEND_API_KEY not set — skipped email to "${message.to}"` +
        ` (subject: ${message.subject})`,
    );
    return { ok: true, skipped: true };
  }

  try {
    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      console.error(`[mail] Resend API error ${response.status}:`, body);
      return { ok: false, error: `Resend API error ${response.status}` };
    }
    return { ok: true };
  } catch (error) {
    console.error("[mail] Failed to send via Resend:", error);
    return { ok: false, error: "Failed to send email" };
  }
}
