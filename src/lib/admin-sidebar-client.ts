/**
 * Client-side admin sidebar collapse preference — the cookie name shared
 * with the server helper (`src/lib/admin-sidebar.ts`) and the writer used
 * by the sidebar toggle.
 */
export const SIDEBAR_COOKIE = "open-ita-admin-sidebar-collapsed";

/** Persists the collapse preference in a cookie (1-year, site-wide). */
export function writeSidebarCollapsedCookie(value: boolean): void {
  try {
    document.cookie = `${SIDEBAR_COOKIE}=${value ? "1" : "0"}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // Cookie storage unavailable — preference just won't persist.
  }
}
