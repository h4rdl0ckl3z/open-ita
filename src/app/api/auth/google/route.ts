import { NextResponse } from "next/server";

import {
  googleAuthorizeUrl,
  googleEnabled,
  newStateNonce,
  OAUTH_RETURN_COOKIE,
  OAUTH_STATE_COOKIE,
  safeReturnPath,
} from "@/lib/oauth";

export const runtime = "nodejs";

/**
 * `GET /api/auth/google?return=/eservices/apply/…` — starts Google Login for
 * the application form (same flow as LINE Login): CSRF `state` + validated
 * `return` cookies, then a redirect to Google's authorize URL. 503 when
 * Google OAuth is not configured.
 */
export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  if (!googleEnabled()) {
    return NextResponse.json(
      { error: "Google login is not configured (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET)" },
      { status: 503 },
    );
  }
  const returnUrl = new URL(request.url).searchParams.get("return");
  const state = newStateNonce();

  const response = NextResponse.redirect(googleAuthorizeUrl(origin, state));
  response.cookies.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  response.cookies.set(OAUTH_RETURN_COOKIE, safeReturnPath(returnUrl), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return response;
}
