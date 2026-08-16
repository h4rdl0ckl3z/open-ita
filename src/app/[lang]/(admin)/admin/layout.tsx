import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BookOpenText,
  FolderOpen,
  LayoutDashboard,
  LayoutTemplate,
  Palette,
  Settings2,
} from "lucide-react";

import { AdminSignOut } from "@/components/auth/AdminSignOut";
import { getDictionary, getLocale } from "@/i18n/request";
import { getAdminSession } from "@/lib/auth-guard";
import { siteUrl } from "@/lib/nav-url";

/**
 * Admin section shell. Every route under `/[lang]/admin` is wrapped by this
 * layout — visitors without an admin session are redirected to the sign-in
 * page (the locale comes from the i18n layer, server-only, matching the rest
 * of the app).
 *
 * Lives in its own `(admin)` route group next to `(site)`, so the admin
 * panel renders a purpose-built shell (session strip + dashboard link + tool
 * navigation + sign-out) instead of inheriting the public site chrome
 * (header, footer, demo banner, cookie consent, bottom nav, floating
 * actions) from the `(site)` layout.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [currentLang, dict] = await Promise.all([
    getLocale(),
    getDictionary(),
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

  const t = dict.admin.dashboard;
  const base = `/${currentLang}/admin`;
  const navItems = [
    { href: `${base}/pages`, label: t.toolPages, icon: BookOpenText },
    { href: `${base}/ita-years`, label: t.toolItaYears, icon: FolderOpen },
    { href: `${base}/eservices`, label: t.toolEServices, icon: LayoutTemplate },
    { href: `${base}/theme`, label: t.toolTheme, icon: Palette },
    { href: `${base}/settings`, label: t.toolSettings, icon: Settings2 },
  ];

  return (
    <div className="min-h-dvh bg-muted/30">
      {/* Signed-in session strip (email + sign-out) */}
      <AdminSignOut dict={dict} />
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link
            href={base}
            className="flex shrink-0 items-center gap-2 font-heading text-sm font-bold text-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LayoutDashboard className="size-4" aria-hidden />
            </span>
            <span className="hidden sm:inline">{t.title}</span>
          </Link>
          <nav
            aria-label={t.tools}
            className="scrollbar-none -mx-1 flex flex-1 items-center gap-1 overflow-x-auto px-1"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
              >
                <item.icon className="size-3.5" aria-hidden />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="main" className="min-w-0 flex-1">
        {children}
      </main>
    </div>
  );
}
