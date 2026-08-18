/**
 * OpenITA — OAuth helpers for the public application form (LINE Login and
 * Google Login) and for staff LINE connectivity on the admin users screen.
 *
 * Flow (Authorization Code):
 *   start route  → set `oa_state` (CSRF nonce) + `oa_return` cookies,
 *                  redirect to the provider's authorize URL;
 *   callback     → verify `state`, exchange the code at the token endpoint,
 *                  fetch the profile, set a signed `oa_identity` cookie,
 *                  redirect back to `oa_return`.
 *
 * The identity cookie is HMAC-signed (no JWT dependency) and httpOnly, so a
 * forged cookie is rejected. A provider is only offered when its env
 * credentials are present; when disabled the start routes 503 and the forms
 * simply don't render the button.
 *
 * Env: LINE_CHANNEL_ID / LINE_CHANNEL_SECRET, GOOGLE_CLIENT_ID /
 * GOOGLE_CLIENT_SECRET. The cookie-signing secret falls back to
 * NEXT_SERVER_ACTIONS_ENCRYPTION_KEY (set in .env for stable dev sessions).
 */
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const COOKIE_SECRET =
  process.env.OAUTH_COOKIE_SECRET ??
  process.env.NEXT_SERVER_ACTIONS_ENCRYPTION_KEY ??
  "openita-oauth-dev-secret";

export const LINE_IDENTITY_COOKIE = "oa_line_identity";
export const GOOGLE_IDENTITY_COOKIE = "oa_google_identity";
export const OAUTH_STATE_COOKIE = "oa_state";
export const OAUTH_RETURN_COOKIE = "oa_return";

export type LineIdentity = {
  provider: "line";
  userId: string;
  displayName: string;
  pictureUrl?: string | null;
};

export type GoogleIdentity = {
  provider: "google";
  sub: string;
  name: string;
  email: string;
  emailVerified: boolean;
  picture?: string | null;
};

export type OAuthIdentity = LineIdentity | GoogleIdentity;

export function oauthProvidersEnabled(): { line: boolean; google: boolean } {
  return {
    line: Boolean(process.env.LINE_CHANNEL_ID && process.env.LINE_CHANNEL_SECRET),
    google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
  };
}

/** A safe return path — must be a same-origin relative URL (no open redirect). */
export function safeReturnPath(raw: string | null): string {
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return "/eservices/apply";
}

function sign(payload: string): string {
  return createHmac("sha256", COOKIE_SECRET).update(payload).digest("hex");
}

function encodeIdentity(identity: OAuthIdentity): string {
  const payload = Buffer.from(JSON.stringify(identity), "utf8").toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function decodeIdentity(
  value: string | undefined,
): OAuthIdentity | null {
  if (!value) return null;
  const [payload, sig] = value.split(".");
  if (!payload || !sig) return null;
  const expected = createHmac("sha256", COOKIE_SECRET).update(payload).digest();
  const given = Buffer.from(sig, "hex");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as OAuthIdentity;
  } catch {
    return null;
  }
}

export function newStateNonce(): string {
  return randomBytes(24).toString("hex");
}

/* ── LINE Login ───────────────────────────────────────────────────────── */

export function lineEnabled(): boolean {
  return Boolean(process.env.LINE_CHANNEL_ID && process.env.LINE_CHANNEL_SECRET);
}

export function lineAuthorizeUrl(origin: string, state: string): string {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: process.env.LINE_CHANNEL_ID ?? "",
    redirect_uri: `${origin}/api/auth/line/callback`,
    state,
    scope: "openid profile",
  });
  return `https://access.line.me/oauth2/v2.1/authorize?${params.toString()}`;
}

export async function lineExchangeCode(
  origin: string,
  code: string,
): Promise<{ accessToken: string } | null> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: `${origin}/api/auth/line/callback`,
    client_id: process.env.LINE_CHANNEL_ID ?? "",
    client_secret: process.env.LINE_CHANNEL_SECRET ?? "",
  });
  const response = await fetch("https://api.line.me/oauth2/v2.1/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) return null;
  const data = (await response.json()) as { access_token?: string };
  return data.access_token ? { accessToken: data.access_token } : null;
}

export async function lineProfile(
  accessToken: string,
): Promise<LineIdentity | null> {
  const response = await fetch("https://api.line.me/v2/profile", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok) return null;
  const data = (await response.json()) as {
    userId?: string;
    displayName?: string;
    pictureUrl?: string;
  };
  if (!data.userId || !data.displayName) return null;
  return {
    provider: "line",
    userId: data.userId,
    displayName: data.displayName,
    pictureUrl: data.pictureUrl ?? null,
  };
}

/* ── Google Login ─────────────────────────────────────────────────────── */

export function googleEnabled(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function googleAuthorizeUrl(origin: string, state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    redirect_uri: `${origin}/api/auth/google/callback`,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function googleExchangeCode(
  origin: string,
  code: string,
): Promise<{ accessToken: string } | null> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: `${origin}/api/auth/google/callback`,
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
  });
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) return null;
  const data = (await response.json()) as { access_token?: string };
  return data.access_token ? { accessToken: data.access_token } : null;
}

export async function googleProfile(
  accessToken: string,
): Promise<GoogleIdentity | null> {
  const response = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok) return null;
  const data = (await response.json()) as {
    sub?: string;
    name?: string;
    email?: string;
    email_verified?: boolean;
    picture?: string;
  };
  if (!data.sub || !data.email) return null;
  return {
    provider: "google",
    sub: data.sub,
    name: data.name ?? data.email,
    email: data.email,
    emailVerified: Boolean(data.email_verified),
    picture: data.picture ?? null,
  };
}

/* ── Identity cookie ──────────────────────────────────────────────────── */

export function identityCookieValue(identity: OAuthIdentity): string {
  return encodeIdentity(identity);
}

export function readIdentityCookie(
  cookieName: string,
  value: string | undefined,
): OAuthIdentity | null {
  if (cookieName !== LINE_IDENTITY_COOKIE && cookieName !== GOOGLE_IDENTITY_COOKIE) {
    return null;
  }
  return decodeIdentity(value);
}

export const IDENTITY_COOKIE_MAX_AGE = 60 * 60 * 2; // 2 hours — long enough to fill a form
