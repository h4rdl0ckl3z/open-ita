"use client";

import { AdminBreadcrumb } from "@/components/admin/AdminBreadcrumb";
import { AdminKeyboardShortcuts } from "@/components/admin/AdminKeyboardShortcuts";
import { AdminTopBarActions } from "@/components/admin/AdminTopBarActions";
import { AppSidebar } from "@/components/admin/app-sidebar";
import { SidebarToggle } from "@/components/admin/SidebarToggle";
import { SidebarInset, SidebarProvider } from "@/components/admin/sidebar";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";

/**
 * Admin section shell (shadcn `sidebar-07` layout). `SidebarProvider` owns
 * the desktop collapse state (cookie-persisted through the provider) and the
 * mobile Sheet; the inset column carries a mobile top bar (trigger +
 * breadcrumb without the root crumb), the desktop breadcrumb bar, and the
 * page content. `defaultCollapsed` comes from the server layout (cookie
 * read), so the first paint already matches the stored preference.
 */
export function AdminShell({
  dict,
  lang,
  defaultCollapsed = false,
  userEmail,
  children,
}: {
  dict: Dictionary;
  lang: Locale;
  /** Server-rendered initial state (read from a cookie in the admin layout). */
  defaultCollapsed?: boolean;
  /** Signed-in user's email from the server session (avoids a client-only
   *  session hydration mismatch in the NavUser avatar initials). */
  userEmail: string;
  children: React.ReactNode;
}) {
  const t = dict.admin.dashboard;

  return (
    <SidebarProvider defaultOpen={!defaultCollapsed} className="bg-muted/30">
      <AdminKeyboardShortcuts dict={dict} lang={lang} />
      <AppSidebar dict={dict} lang={lang} userEmail={userEmail} />
      <SidebarInset className="bg-muted/30!">
        {/* Mobile top bar (lg:hidden) — toggle + breadcrumb */}
        <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-border bg-background/95 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 lg:hidden print:hidden">
          <SidebarToggle
            collapseLabel={t.collapseSidebar}
            expandLabel={t.expandSidebar}
            className="-ml-1 shrink-0"
          />
          <span className="min-w-0 flex-1">
            <AdminBreadcrumb dict={dict} lang={lang} showRoot={false} />
          </span>
          <AdminTopBarActions dict={dict} lang={lang} />
        </header>

        {/* Desktop breadcrumb bar (hidden below lg) — same sidebar toggle as
            the mobile top bar so it is available on every screen size; h-14
            and root-less crumbs keep both bars visually identical. */}
        <div className="sticky top-0 z-30 hidden h-14 items-center gap-2 border-b border-border bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 lg:flex print:hidden">
          <SidebarToggle
            collapseLabel={t.collapseSidebar}
            expandLabel={t.expandSidebar}
            className="-ml-1 shrink-0"
          />
          <AdminBreadcrumb dict={dict} lang={lang} showRoot={false} />
          <AdminTopBarActions dict={dict} lang={lang} />
        </div>

        <div className="min-w-0 flex-1">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
