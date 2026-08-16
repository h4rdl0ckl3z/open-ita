/**
 * Admin sidebar collapse preference.
 *
 * Stored in a cookie (not localStorage) so the server layout can render the
 * sidebar in its true state on first paint — no flash of the expanded rail
 * while the client hydrates. The server layout reads it via `cookies()`
 * (`readServerSidebarCollapsed`) and passes the value down as the initial
 * state; toggling writes it back with `writeSidebarCollapsedCookie`
 * (src/lib/admin-sidebar-client.ts).
 */
import "server-only";

import { SIDEBAR_COOKIE } from "./admin-sidebar-client";

/** Reads the stored preference server-side (`next/headers` cookies). */
export async function readServerSidebarCollapsed(): Promise<boolean> {
  try {
    const { cookies } = await import("next/headers");
    return (await cookies()).get(SIDEBAR_COOKIE)?.value === "1";
  } catch {
    return false;
  }
}
