/**
 * OpenITA — LINE Webhook signature verification and event handling.
 *
 * Verifies that incoming webhook requests are signed by the LINE channel
 * secret (HMAC-SHA256), then dispatches events to the appropriate handler.
 *
 * Environment: `LINE_CHANNEL_SECRET` — the channel secret from the LINE
 * Developers Console (Basic settings → Channel secret).
 */
import crypto from "node:crypto";

const LINE_CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET;

/**
 * Verify the `X-Line-Signature` header against the raw request body.
 * Returns `true` when the secret is not configured (permissive mode for dev)
 * or when the HMAC matches.
 */
export function verifyLineSignature(
  body: string,
  signature: string | null,
): boolean {
  if (!LINE_CHANNEL_SECRET) {
    // No secret configured — allow through in dev/demo.
    return true;
  }
  if (!signature) return false;

  const hmac = crypto.createHmac("sha256", LINE_CHANNEL_SECRET);
  hmac.update(body);
  const expected = hmac.digest("base64");
  return expected === signature;
}

/** Parsed LINE webhook event (subset we handle). */
export interface LineWebhookEvent {
  type: "follow" | "unfollow" | "message" | "postback" | "leave";
  replyToken?: string;
  source: {
    type: "user" | "group" | "room";
    userId?: string;
  };
  message?: {
    type: "text" | "image" | "sticker" | "video" | "audio" | "file" | "location";
    text?: string;
    id?: string;
  };
  postback?: {
    data: string;
    params?: Record<string, unknown>;
  };
}

/**
 * Parse the LINE webhook request body and return the event array.
 * Returns an empty array when the body is malformed.
 */
export function parseWebhookEvents(body: unknown): LineWebhookEvent[] {
  if (
    !body ||
    typeof body !== "object" ||
    !Array.isArray((body as Record<string, unknown>).events)
  ) {
    return [];
  }
  return (body as { events: LineWebhookEvent[] }).events;
}
