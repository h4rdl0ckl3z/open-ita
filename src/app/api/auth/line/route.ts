import { NextResponse } from "next/server";

import {
  lineAuthorizeUrl,
  lineEnabled,
  newStateNonce,
  OAUTH_RETURN_COOKIE,
  OAUTH_STATE_COOKIE,
  safeReturnPath,
} from "@/lib/oauth";

export const runtime = "nodejs";

/**
 * `GET /api/auth/line?return=/eservices/apply/…` — starts LINE Login for the
 * application form. Sets the CSRF `state` + validated `return` cookies and
 * redirects to LINE's authorize URL. 503 when LINE is not configured.
 */
export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  if (!lineEnabled()) {
    return NextResponse.json(
      { error: "LINE login is not configured (LINE_CHANNEL_ID / LINE_CHANNEL_SECRET)" },
      { status: 503 },
    );
  }
  const returnUrl = new URL(request.url).searchParams.get("return");
  const state = newStateNonce();

  const response = NextResponse.redirect(lineAuthorizeUrl(origin, state));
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
