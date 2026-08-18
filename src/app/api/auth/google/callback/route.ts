import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import {
  GOOGLE_IDENTITY_COOKIE,
  googleExchangeCode,
  googleProfile,
  identityCookieValue,
  OAUTH_RETURN_COOKIE,
  OAUTH_STATE_COOKIE,
  safeReturnPath,
  type GoogleIdentity,
} from "@/lib/oauth";

export const runtime = "nodejs";

function errorRedirect(returnPath: string): NextResponse {
  const response = NextResponse.redirect(
    `${returnPath}${returnPath.includes("?") ? "&" : "?"}oauth_error=google`,
  );
  response.cookies.delete(OAUTH_STATE_COOKIE);
  response.cookies.delete(OAUTH_RETURN_COOKIE);
  return response;
}

/**
 * `GET /api/auth/google/callback?code=…&state=…` — Google's redirect target.
 * Verifies the CSRF state cookie, exchanges the code for the profile and
 * stores a signed `oa_google_identity` cookie (verified email + name) so the
 * application form can pre-fill the applicant's contact email.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = url.origin;
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieStore = await cookies();
  const cookieState = cookieStore.get(OAUTH_STATE_COOKIE)?.value;
  const returnPath = safeReturnPath(cookieStore.get(OAUTH_RETURN_COOKIE)?.value ?? null);

  if (!code || !state || !cookieState || state !== cookieState) {
    return errorRedirect(returnPath);
  }

  const token = await googleExchangeCode(origin, code);
  if (!token) return errorRedirect(returnPath);
  const profile = await googleProfile(token.accessToken);
  if (!profile) return errorRedirect(returnPath);

  const identity: GoogleIdentity = profile;
  const response = NextResponse.redirect(returnPath);
  response.cookies.set(GOOGLE_IDENTITY_COOKIE, identityCookieValue(identity), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 7200,
  });
  response.cookies.delete(OAUTH_STATE_COOKIE);
  response.cookies.delete(OAUTH_RETURN_COOKIE);
  return response;
}
