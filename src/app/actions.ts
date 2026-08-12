"use server";

import webpush from "web-push";

import { defaultLocale } from "@/i18n/config";
import { SITE_CONFIG } from "@/lib/config";

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
const VAPID_SUBJECT =
  process.env.VAPID_SUBJECT ?? `mailto:${SITE_CONFIG.contact.email}`;

// Empty strings are harmless here — web-push validates at send time, so the
// module loads fine even when VAPID keys are not configured yet.
webpush.setVapidDetails(
  VAPID_SUBJECT,
  VAPID_PUBLIC_KEY ?? "",
  VAPID_PRIVATE_KEY ?? "",
);

/**
 * Push subscription exactly as serialized from the browser
 * (JSON.parse(JSON.stringify(PushSubscription))).
 */
export interface PushSubscriptionRecord {
  endpoint: string;
  expirationTime: number | null;
  keys: { p256dh: string; auth: string };
}

/**
 * Demo-mode in-memory subscription store. Subscriptions live for the lifetime
 * of the server process — swap this Map for a database table in production.
 * The data-service layer is not used here because push subscriptions are
 * per-visitor runtime data, not static portal content.
 */
const subscriptions = new Map<string, PushSubscriptionRecord>();

const keysConfigured = Boolean(VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY);

/** Register (or refresh) a push subscription. */
export async function subscribeUser(
  subscription: PushSubscriptionRecord,
): Promise<{ success: boolean; error?: string }> {
  if (!keysConfigured) {
    return { success: false, error: "VAPID keys are not configured" };
  }
  if (!subscription?.endpoint) {
    return { success: false, error: "Invalid subscription" };
  }
  subscriptions.set(subscription.endpoint, subscription);
  return { success: true };
}

/** Remove a push subscription by endpoint. */
export async function unsubscribeUser(
  endpoint: string,
): Promise<{ success: boolean }> {
  if (endpoint) subscriptions.delete(endpoint);
  return { success: true };
}

/**
 * Send a web push notification to every stored subscription.
 *
 * NOTE: this action is intentionally unauthenticated for the demo — in
 * production it must be gated behind an admin-only endpoint, otherwise any
 * visitor could push notifications to every subscriber.
 */
export async function sendNotification(input: {
  title: string;
  body: string;
  url?: string;
}): Promise<{
  success: boolean;
  sent: number;
  total: number;
  error?: string;
}> {
  // Safety net: this action is intentionally unauthenticated for the demo
  // (any visitor can broadcast). Refuse to run outside demo mode until it is
  // gated behind an admin-only endpoint (planned Better Auth integration).
  if (!SITE_CONFIG.isDemoMode) {
    return {
      success: false,
      sent: 0,
      total: subscriptions.size,
      error: "Send is only available in demo mode",
    };
  }
  if (!keysConfigured) {
    return {
      success: false,
      sent: 0,
      total: subscriptions.size,
      error: "VAPID keys are not configured",
    };
  }
  if (subscriptions.size === 0) {
    return { success: false, sent: 0, total: 0, error: "No subscriptions" };
  }

  const payload = JSON.stringify({
    title: input.title,
    body: input.body,
    url: input.url ?? `/${defaultLocale}/news`,
    icon: "/icons/icon-192x192.png",
    badge: "/icons/icon-192x192.png",
  });

  let sent = 0;
  for (const [endpoint, subscription] of subscriptions) {
    try {
      await webpush.sendNotification(subscription, payload);
      sent += 1;
    } catch (error) {
      // 404/410 means the subscription is gone (revoked/uninstalled) — drop it.
      const statusCode = (error as { statusCode?: number }).statusCode;
      if (statusCode === 404 || statusCode === 410) {
        subscriptions.delete(endpoint);
      }
    }
  }
  return { success: sent > 0, sent, total: subscriptions.size };
}
