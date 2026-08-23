import { redirect } from "next/navigation";

import { AdminShell } from "@/components/admin/AdminShell";
import { getDictionary, getLocale } from "@/i18n/request";
import { readServerSidebarCollapsed } from "@/lib/admin-sidebar";
import { getAdminSession } from "@/lib/auth-guard";
import { siteUrl } from "@/lib/nav-url";
import { TooltipProvider } from "@/components/admin/tooltip";

/**
 * Admin section shell. Every route under `/[lang]/admin` is wrapped by this
 * layout — visitors without an admin session are redirected to the sign-in
 * page (the locale comes from the i18n layer, server-only, matching the rest
 * of the app).
 *
 * Lives in its own `(admin)` route group next to `(site)`, so the admin
 * panel renders a purpose-built shell instead of inheriting the public site
 * chrome (header, footer, demo banner, cookie consent, bottom nav, floating
 * actions) from the `(site)` layout. The chrome is the official shadcn
 * `sidebar-07` sidebar (`AdminShell` — SidebarProvider + AppSidebar +
 * breadcrumb bars), so dashboard, pages, ita-years, score history,
 * eservices, theme, settings and audit logs stay one click away on every
 * admin page. The collapse preference is read from a cookie here so the
 * first paint already matches the stored state.
 */
export const dynamic = "force-dynamic";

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
    <AdminShell
      dict={dict}
      lang={currentLang}
      defaultCollapsed={sidebarCollapsed}
      userEmail={session.user.email}
    >
      <TooltipProvider>{children}</TooltipProvider>
    </AdminShell>
  );
}
