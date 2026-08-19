/**
 * OpenITA — Shared auth helper for /api/v1/* routes.
 *
 * Extracts the authenticated session from request headers via Better Auth.
 * Returns `null` for unauthenticated requests (callers decide whether to
 * return 401 or serve public data).
 */
import { auth } from "@/lib/auth";

export async function getApiSession(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });
    return session;
  } catch {
    return null;
  }
}
