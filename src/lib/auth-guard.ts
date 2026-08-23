import "server-only";

import { headers } from "next/headers";

import { isAdminRole } from "@/lib/auth-permissions";
import { auth } from "./auth";

/** The session shape returned by `auth.api.getSession` with an admin role. */
export interface AdminSession {
  user: {
    id: string;
    name: string;
    email: string;
    role: string | null;
  };
}

/**
 * Resolves the current request's Better Auth session and returns it only for
 * users with an admin role (`superAdmin` — see src/lib/auth-permissions.ts;
 * set on the seeded admin account, see src/db/seed/index.ts). Returns null
 * for anonymous visitors, non-admin users, and when the session is
 * missing/expired.
 *
 * Server-only (reads request headers). Used by the admin layout guard and by
 * the protected server actions / API routes (saveTheme, saveSiteConfig,
 * sendNotification, POST /api/covers).
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    if (!session?.user) return null;
    if (!isAdminRole(session.user.role)) return null;
    return {
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
      },
    };
  } catch {
    // Invalid/missing cookie, DB unavailable in demo mode, etc. — treat as
    // unauthenticated rather than crashing the page.
    return null;
  }
}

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
