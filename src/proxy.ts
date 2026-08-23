import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Next.js middleware — proxy check for maintenance mode.
 *
 * When `web_settings.is_maintenance_mode` is true, all public visitors are
 * redirected to `/{lang}/maintenance`. Admin routes (`/admin`), API routes
 * (`/api`), the maintenance page itself, and static assets are excluded so
 * administrators can still access the site and disable maintenance.
 *
 * The flag is read by fetching the internal `/api/web-settings` endpoint
 * (GET is public, lightweight). A 30-second in-memory cache avoids hitting
 * the API on every request.
 */

const CACHE_TTL_MS = 30_000;
let maintenanceCache: { enabled: boolean; ts: number } = { enabled: false, ts: 0 };

async function getMaintenanceMode(origin: string): Promise<boolean> {
  const now = Date.now();
  if (now - maintenanceCache.ts < CACHE_TTL_MS) return maintenanceCache.enabled;

  try {
    const res = await fetch(`${origin}/api/web-settings`, {
      // Short timeout — this is a lightweight metadata endpoint.
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return maintenanceCache.enabled;
    const data = (await res.json()) as { isMaintenanceMode?: boolean };
    maintenanceCache = { enabled: Boolean(data.isMaintenanceMode), ts: now };
    return maintenanceCache.enabled;
  } catch {
    // Network error or timeout — keep the cached value.
    return maintenanceCache.enabled;
  }
}

/** Paths that should never be redirected to the maintenance page. */
function isExcludedPath(pathname: string): boolean {
  // Admin routes live under /[lang]/admin/… (e.g. /th/admin/dashboard),
  // so a simple startsWith("/admin") never matches. Split and check the
  // second segment (index 1) after the locale.
  const segments = pathname.split("/").filter(Boolean);
  const isAdminPath = segments[1] === "admin";

  return (
    pathname.startsWith("/api") ||
    isAdminPath ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/icons") ||
    pathname.startsWith("/manifest") ||
    pathname.startsWith("/sw.js") ||
    pathname.includes("/maintenance") ||
    pathname.endsWith(".ico") ||
    pathname.endsWith(".png") ||
    pathname.endsWith(".svg") ||
    pathname.endsWith(".jpg") ||
    pathname.endsWith(".webp")
  );
}

/** Extract the locale segment from the pathname (default "th"). */
function extractLocale(pathname: string): string {
  const segment = pathname.split("/")[1];
  return segment === "en" || segment === "th" ? segment : "th";
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── Default-locale redirect ──────────────────────────────────────────────
  // When the user hits the bare origin (`/`), automatically redirect to the
  // default locale (`/th`) so every page is always under a `[lang]` segment.
  if (pathname === "/") {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/th";
    return NextResponse.redirect(redirectUrl);
  }

  if (isExcludedPath(pathname)) {
    return NextResponse.next();
  }

  const enabled = await getMaintenanceMode(request.nextUrl.origin);
  if (!enabled) return NextResponse.next();

  const locale = extractLocale(pathname);
  const maintenanceUrl = request.nextUrl.clone();
  maintenanceUrl.pathname = `/${locale}/maintenance`;
  return NextResponse.redirect(maintenanceUrl);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico, sitemap.xml, robots.txt
     */
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
