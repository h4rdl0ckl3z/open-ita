import { redirect } from "next/navigation";

import { AdminBreadcrumb } from "@/components/admin/AdminBreadcrumb";
import { AdminKeyboardShortcuts } from "@/components/admin/AdminKeyboardShortcuts";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { getDictionary, getLocale } from "@/i18n/request";
import { readServerSidebarCollapsed } from "@/lib/admin-sidebar";
import { getAdminSession } from "@/lib/auth-guard";
import { siteUrl } from "@/lib/nav-url";

/**
 * Admin section shell. Every route under `/[lang]/admin` is wrapped by this
 * layout — visitors without an admin session are redirected to the sign-in
 * page (the locale comes from the i18n layer, server-only, matching the rest
 * of the app).
 *
 * Lives in its own `(admin)` route group next to `(site)`, so the admin
 * panel renders a purpose-built shell instead of inheriting the public site
 * chrome (header, footer, demo banner, cookie consent, bottom nav, floating
 * actions) from the `(site)` layout. The chrome is a persistent `AdminSidebar`
 * (desktop vertical nav + mobile sheet) — dashboard, pages, ita-years,
 * eservices, theme and settings stay one click away on every admin page.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [currentLang, dict, sidebarCollapsed] = await Promise.all([
    getLocale(),
    getDictionary(),
    readServerSidebarCollapsed(),
  ]);
  const session = await getAdminSession();
  if (!session) {
    // Send the visitor back to where they came from after signing in.
    redirect(
      `${siteUrl("/auth/sign-in", currentLang)}?redirectTo=${encodeURIComponent(
        siteUrl("/admin", currentLang)
      )}`
    );
  }

  return (
    <div className="flex min-h-dvh bg-muted/30">
      <AdminKeyboardShortcuts dict={dict} lang={currentLang} />
      <AdminSidebar
        dict={dict}
        lang={currentLang}
        defaultCollapsed={sidebarCollapsed}
      />
      <div className="min-w-0 flex-1">
        <div className="sticky top-0 z-30 hidden items-center border-b border-border bg-background/95 px-4 py-2.5 backdrop-blur supports-[backdrop-filter]:bg-background/80 lg:flex">
          <AdminBreadcrumb dict={dict} lang={currentLang} />
        </div>
        <main id="main" className="min-w-0 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
