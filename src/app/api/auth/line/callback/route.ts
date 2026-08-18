import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import {
  identityCookieValue,
  LINE_IDENTITY_COOKIE,
  lineExchangeCode,
  lineProfile,
  OAUTH_RETURN_COOKIE,
  OAUTH_STATE_COOKIE,
  safeReturnPath,
  type LineIdentity,
} from "@/lib/oauth";

export const runtime = "nodejs";

function errorRedirect(returnPath: string): NextResponse {
  const response = NextResponse.redirect(
    `${returnPath}${returnPath.includes("?") ? "&" : "?"}oauth_error=line`,
  );
  response.cookies.delete(OAUTH_STATE_COOKIE);
  response.cookies.delete(OAUTH_RETURN_COOKIE);
  return response;
}

/**
 * `GET /api/auth/line/callback?code=…&state=…` — LINE's redirect target.
 * Verifies the CSRF state cookie, exchanges the code for a profile, stores a
 * signed `oa_line_identity` cookie and redirects back to the application
 * form. When a staff session is present (admin users screen "connect LINE"),
 * the user's `line_user_id` is persisted so LINE approver alerts can be
 * routed to them.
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

  const token = await lineExchangeCode(origin, code);
  if (!token) return errorRedirect(returnPath);
  const profile = await lineProfile(token.accessToken);
  if (!profile) return errorRedirect(returnPath);

  // Persist the LINE user id on the logged-in staff account (users screen).
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (session?.user) {
      const [{ users }, { getDb }, { eq }] = await Promise.all([
        import("@/db/schema/auth-schema"),
        import("@/db"),
        import("drizzle-orm"),
      ]);
      await getDb()
        .update(users)
        .set({ lineUserId: profile.userId })
        .where(eq(users.id, session.user.id));
    }
  } catch (error) {
    console.error("Failed to persist staff line_user_id:", error);
  }

  const identity: LineIdentity = profile;
  const response = NextResponse.redirect(returnPath);
  response.cookies.set(LINE_IDENTITY_COOKIE, identityCookieValue(identity), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 7200,
  });
  response.cookies.delete(OAUTH_STATE_COOKIE);
  response.cookies.delete(OAUTH_RETURN_COOKIE);
  return response;
}
