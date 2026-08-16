"use server";

import webpush from "web-push";

import { defaultLocale } from "@/i18n/config";
import { auth } from "@/lib/auth";
import { getAdminSession } from "@/lib/auth-guard";
import { SITE_CONFIG } from "@/lib/config";
import { publishItaPost, publishSiteConfig, publishTheme } from "@/lib/data-service";
import { validateTheme } from "@/lib/theme-engine";
import type { ItaDocument } from "@/types/ita";
import type {
  ItaPostContent,
  SiteConfig,
  ThemeConfig,
} from "@/types/open-ita";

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
 * Demo-mode admin bootstrap. Without a `DATABASE_URL` auth runs on the
 * in-memory adapter, so the seeded admin account does not exist — create it
 * on demand (idempotent) so the login page works in the demo. With a
 * database, the account comes from `npm run db:seed` instead.
 *
 * Uses the admin-plugin `createUser` endpoint (not the public sign-up) so
 * the account gets the `superAdmin` role — the admin plugin's `defaultRole`
 * is now `officer` (RBAC: src/lib/auth-permissions.ts).
 */
export async function ensureDemoAdmin(): Promise<{
  ok: boolean;
  error?: string;
}> {
  if (process.env.DATABASE_URL) {
    return { ok: true }; // seeded via npm run db:seed
  }
  if (!SITE_CONFIG.isDemoMode) {
    return { ok: false, error: "Admin bootstrap is only available in demo mode" };
  }
  const email = process.env.ADMIN_EMAIL ?? "admin@thungsuk.go.th";
  const password = process.env.ADMIN_PASSWORD ?? "admin1234";
  try {
    // Called from a server action there is no request/session context, so
    // the admin permission check is skipped (same path as the seed script).
    await auth.api.createUser({
      body: { email, password, name: "Site Admin", role: "superAdmin" },
      asResponse: true,
    });
  } catch {
    // Already exists (or email/password config issue) — the login form will
    // surface the real error at submit time.
  }
  return { ok: true };
}

/**
 * Publish a Theme Engine configuration (editor "Save").
 *
 * Persists via the data layer (`publishTheme`): with `DATABASE_URL` the org's
 * `web_config` row is upserted (theme JSONB + `themeVersion` bump +
 * `publishedAt`); without a DB it falls back to the demo `theme-override.json`
 * file. The public site is statically generated, so the saved theme applies
 * on the next `npm run build`. The draft is validated against WCAG 2.1 AA
 * before saving unless `force` is set — same policy as the editor's contrast
 * panel.
 *
 * NOTE: demo-only and intentionally unauthenticated, like `sendNotification`
 * below — gate behind admin auth before deploying.
 */
export async function saveTheme(input: {
  theme: ThemeConfig;
  force?: boolean;
}): Promise<{ ok: boolean; version?: number; errors?: string[] }> {
  // Admin-only: requires a signed-in user with role `admin` (see auth-guard).
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, errors: ["Unauthorized — sign in as an admin first"] };
  }
  if (!SITE_CONFIG.isDemoMode) {
    return { ok: false, errors: ["Theme editor is only available in demo mode"] };
  }
  const { theme, force } = input;
  if (!theme || typeof theme !== "object" || !theme.tokens?.palette) {
    return { ok: false, errors: ["Invalid theme payload"] };
  }
  try {
    const errors = validateTheme(theme);
    if (errors.length > 0 && !force) {
      return { ok: false, errors };
    }
    const version = await publishTheme(theme);
    return { ok: true, version };
  } catch {
    return { ok: false, errors: ["Could not save the theme"] };
  }
}

/**
 * Publish site settings (org identity / contact / social) — the
 * site-settings editor's "Save". Persists via `publishSiteConfig` onto the
 * org's `web_config` row (`site_config` JSONB); unlike the theme there is no
 * no-DB demo fallback, so without `DATABASE_URL` the error is surfaced in the
 * form. The public site is statically generated, so changes apply on the
 * next `npm run build` (same contract as the theme editor).
 *
 * NOTE: intentionally unauthenticated like `saveTheme` — gate behind admin
 * auth before deploying.
 */
export async function saveSiteConfig(input: {
  siteConfig: SiteConfig;
}): Promise<{ ok: boolean; errors?: string[] }> {
  // Admin-only: requires a signed-in user with role `admin` (see auth-guard).
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, errors: ["Unauthorized — sign in as an admin first"] };
  }
  const { siteConfig } = input;
  if (
    !siteConfig ||
    typeof siteConfig !== "object" ||
    !siteConfig.contact ||
    !siteConfig.orgName ||
    !siteConfig.social
  ) {
    return { ok: false, errors: ["Invalid site settings payload"] };
  }
  try {
    await publishSiteConfig(siteConfig);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      errors: [
        error instanceof Error
          ? error.message
          : "Could not save the site settings",
      ],
    };
  }
}

/**
 * Save the Tiptap body composed in the `/ita/[itaId]` editor for an ITA
 * indicator. Admin-only; persists via `publishItaPost` (upsert onto the post
 * row linked by `posts.ita_id` — display fields are derived from the
 * document). Without `DATABASE_URL` the error is surfaced in the form, same
 * contract as `saveSiteConfig`.
 */
export async function saveItaPostContent(input: {
  itaId: string;
  document: ItaDocument;
  content: ItaPostContent;
}): Promise<{ ok: boolean; errors?: string[] }> {
  // Admin-only: requires a signed-in user with role `admin` (see auth-guard).
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, errors: ["Unauthorized — sign in as an admin first"] };
  }
  const { itaId, document, content } = input;
  if (
    !itaId?.trim() ||
    !document?.itaCode ||
    !content ||
    typeof content !== "object" ||
    !content.th ||
    !content.en
  ) {
    return { ok: false, errors: ["Invalid ITA content payload"] };
  }
  // The structured checklist is optional but must be well-formed: each
  // component needs a code, a bilingual title and a known status.
  const components = content.components;
  if (components !== undefined) {
    if (!Array.isArray(components)) {
      return { ok: false, errors: ["Invalid ITA components payload"] };
    }
    for (const component of components) {
      if (
        !component ||
        typeof component.code !== "string" ||
        !component.code.trim() ||
        !component.title ||
        typeof component.title !== "object" ||
        typeof component.title.th !== "string" ||
        typeof component.title.en !== "string" ||
        !["pending", "in_progress", "ready", "published"].includes(
          component.status,
        ) ||
        !Array.isArray(component.fileUrls)
      ) {
        return {
          ok: false,
          errors: ["Invalid ITA component entry"],
        };
      }
    }
  }
  try {
    await publishItaPost({ itaId, document, content });
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      errors: [
        error instanceof Error
          ? error.message
          : "Could not save the ITA content",
      ],
    };
  }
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
  // Admin-only: requires a signed-in user with role `admin` (see auth-guard).
  const session = await getAdminSession();
  if (!session) {
    return {
      success: false,
      sent: 0,
      total: subscriptions.size,
      error: "Unauthorized — sign in as an admin first",
    };
  }
  // Refuse to run outside demo mode until a dedicated admin endpoint exists.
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
