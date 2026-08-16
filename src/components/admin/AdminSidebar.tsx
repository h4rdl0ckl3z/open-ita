"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpenText,
  ChevronRight,
  FolderOpen,
  History,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  ScrollText,
  Settings2,
} from "lucide-react";

import { AdminBreadcrumb } from "@/components/admin/AdminBreadcrumb";
import {
  SIDEBAR_RESET_EVENT,
  SIDEBAR_TOGGLE_EVENT,
} from "@/components/admin/AdminKeyboardShortcuts";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { writeSidebarCollapsedCookie } from "@/lib/admin-sidebar-client";
import { signOut, useSession } from "@/lib/auth-client";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

const CONFIG_OPEN_KEY = "open-ita:admin-config-open";

/**
 * Admin section sidebar, modeled on the shadcn/ui `sidebar-07` block ("a
 * sidebar that collapses to icons"). Desktop shows a full-height vertical
 * nav that collapses to a 64px icon rail with a toggle (labels become
 * tooltips); mobile swaps it for a hamburger-triggered Sheet. Nav items are
 * grouped — main content tools plus a collapsible "configuration" group —
 * and the current tool is highlighted via `usePathname` (nested routes like
 * `/admin/pages/new` stay highlighted on their parent item). The signed-in
 * user lives in a footer dropdown (email + sign-out).
 */
export function AdminSidebar({
  dict,
  lang,
  defaultCollapsed = false,
}: {
  dict: Dictionary;
  lang: Locale;
  /** Server-rendered initial state (read from a cookie in the admin layout). */
  defaultCollapsed?: boolean;
}) {
  const t = dict.admin.dashboard;
  const base = `/${lang}/admin`;
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  // Persisted per-browser (localStorage): whether the "Configuration" group
  // is expanded. Applied after mount (two-pass) so the server render always
  // matches the client's first render; `configHydratedRef` makes the write
  // effect skip its first run so it never overwrites the stored value before
  // the read applies it.
  const [configOpen, setConfigOpen] = useState(true);
  const configHydratedRef = useRef(false);
  // Initialized from the server-rendered cookie value, so the first paint
  // already reflects the stored preference — no flash while the client
  // hydrates. Toggling writes the cookie back (see the effect below).
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  const mainNav = useMemo(
    () => [
      {
        key: "pages",
        href: `${base}/pages`,
        label: t.toolPages,
        icon: BookOpenText,
      },
      {
        key: "ita-years",
        href: `${base}/ita-years`,
        label: t.toolItaYears,
        icon: FolderOpen,
      },
      {
        key: "score-history",
        href: `${base}/ita-score-history`,
        label: t.toolScoreHistory,
        icon: History,
      },
      {
        key: "eservices",
        href: `${base}/eservices`,
        label: t.toolEServices,
        icon: LayoutTemplate,
      },
    ],
    [base, t],
  );

  const configNav = useMemo(
    () => [
      { key: "theme", href: `${base}/theme`, label: t.toolTheme, icon: Palette },
      {
        key: "settings",
        href: `${base}/settings`,
        label: t.toolSettings,
        icon: Settings2,
      },
      {
        key: "audit-logs",
        href: `${base}/audit-logs`,
        label: t.toolAuditLogs,
        icon: ScrollText,
      },
    ],
    [base, t],
  );

  useEffect(() => {
    writeSidebarCollapsedCookie(collapsed);
  }, [collapsed]);

  useEffect(() => {
    // Async read so the server render (expanded) matches the client's first
    // render; the stored preference is applied right after mount.
    queueMicrotask(() => {
      try {
        if (window.localStorage.getItem(CONFIG_OPEN_KEY) === "0") {
          setConfigOpen(false);
        }
      } catch {
        // Private mode / storage disabled — preference just won't persist.
      }
      configHydratedRef.current = true;
    });
  }, []);

  useEffect(() => {
    if (!configHydratedRef.current) return;
    try {
      window.localStorage.setItem(CONFIG_OPEN_KEY, configOpen ? "1" : "0");
    } catch {
      // Private mode / storage disabled — preference just won't persist.
    }
  }, [configOpen]);

  // [ / ] keyboard shortcuts (dispatched by AdminKeyboardShortcuts) toggle
  // the sidebar; clicking the header toggle does the same.
  useEffect(() => {
    const onToggle = () => setCollapsed((v) => !v);
    window.addEventListener(SIDEBAR_TOGGLE_EVENT, onToggle);
    // The settings-page reset restores defaults (expanded, config group open).
    const onReset = () => {
      setCollapsed(false);
      setConfigOpen(true);
    };
    window.addEventListener(SIDEBAR_RESET_EVENT, onReset);
    return () => {
      window.removeEventListener(SIDEBAR_TOGGLE_EVENT, onToggle);
      window.removeEventListener(SIDEBAR_RESET_EVENT, onReset);
    };
  }, []);

  const isActive = (href: string) => {
    if (href === base) return pathname === href || pathname === `${href}/`;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  /** One nav link — pill on desktop, tooltip when collapsed (sidebar-07 style). */
  const renderNavLink = (
    href: string,
    label: string,
    Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>,
    opts?: { tooltip?: boolean; onNavigate?: () => void },
  ) => {
    const active = isActive(href);
    const link = (
      <Link
        href={href}
        onClick={opts?.onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
          collapsed ? "justify-center px-0" : "",
          active
            ? "bg-primary/10 text-primary"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
        )}
      >
        <Icon className="size-4 shrink-0" aria-hidden />
        {!collapsed && <span className="truncate">{label}</span>}
      </Link>
    );
    if (!opts?.tooltip) return link;
    return (
      <Tooltip>
        <TooltipTrigger render={link} />
        <TooltipContent side="right" sideOffset={8}>
          {label}
        </TooltipContent>
      </Tooltip>
    );
  };


  // User footer (sidebar-07 `NavUser`) — avatar with initials, dropdown with
  // email/role, language switcher and sign-out. The trigger shows an active
  // tooltip (email + role) when the sidebar is collapsed to its icon rail.
  // Real session email (not the {email} template) for the avatar initials.
  const userEmail = session?.user?.email ?? "";
  const [userPart = "", domainPart = ""] = userEmail.split("@");
  const initials = `${userPart[0] ?? ""}${domainPart[0] ?? ""}`.toUpperCase() || "A";
  const userTrigger = (
    <Button
      variant="ghost"
      className={cn(
        "w-full gap-3 rounded-xl px-3 py-2.5 font-normal",
        collapsed ? "justify-center px-0" : "justify-start",
      )}
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
        {initials}
      </span>
      {!collapsed && (
        <span className="flex min-w-0 flex-1 flex-col items-start">
          <span className="w-full truncate text-left text-sm font-medium text-foreground">
            {userEmail}
          </span>
          <span className="w-full truncate text-left text-xs text-muted-foreground">
            {t.roleAdmin}
          </span>
        </span>
      )}
      {!collapsed && (
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      )}
    </Button>
  );
  const userFooter = (
    <div className="border-t border-border px-2 py-3">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            collapsed ? (
              <Tooltip>
                <TooltipTrigger render={userTrigger} />
                <TooltipContent side="right" sideOffset={8}>
                  <p className="text-sm font-medium">{userEmail}</p>
                  <p className="text-xs text-muted-foreground">{t.roleAdmin}</p>
                </TooltipContent>
              </Tooltip>
            ) : (
              userTrigger
            )
          }
        />
        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="font-normal">
              <p className="truncate text-sm font-medium text-foreground">
                {userEmail}
              </p>
              <p className="text-xs text-muted-foreground">{t.roleAdmin}</p>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <div className="px-2 py-1.5">
            <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {dict.language.label}
            </p>
            <LanguageSwitcher currentLang={lang} dict={dict} />
          </div>
          <DropdownMenuSeparator />
          <SignOutItem label={dict.admin.login.signOutLabel} />
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );

  return (
    <TooltipProvider delay={200}>
      {/* Mobile top bar (lg:hidden) — dashboard link + hamburger sheet */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 lg:hidden">
        <div className="flex h-14 items-center gap-2 px-4">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" />}>
              <Menu className="size-5" aria-hidden />
              <span className="sr-only">{t.tools}</span>
            </SheetTrigger>
            <SheetContent side="left" className="gap-2 p-4">
              <SheetTitle className="px-3 pt-2 font-heading text-sm font-bold text-foreground">
                {t.title}
              </SheetTitle>
              <nav aria-label={t.tools} className="flex flex-col gap-1">
                {renderNavLink(base, t.title, LayoutDashboard, {
                  onNavigate: () => setMobileOpen(false),
                })}
                {mainNav.map((item) => (
                  <Fragment key={item.key}>
                    {renderNavLink(item.href, item.label, item.icon, {
                      onNavigate: () => setMobileOpen(false),
                    })}
                  </Fragment>
                ))}
                {configNav.map((item) => (
                  <Fragment key={item.key}>
                    {renderNavLink(item.href, item.label, item.icon, {
                      onNavigate: () => setMobileOpen(false),
                    })}
                  </Fragment>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
          <Link
            href={base}
            className="flex items-center gap-2 font-heading text-sm font-bold text-foreground transition-colors hover:text-primary"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LayoutDashboard className="size-4" aria-hidden />
            </span>
            <span className="truncate">{t.title}</span>
          </Link>
          <span className="ml-auto" />
          <AdminBreadcrumb
            dict={dict}
            lang={lang}
            showRoot={false}
          />
        </div>
      </header>

      {/* Desktop sidebar (hidden below lg) — collapses to an icon rail */}
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-border bg-background transition-[width] duration-300 ease-in-out lg:flex",
          collapsed ? "w-16" : "w-64",
        )}
      >
        <div
          className={cn(
            "flex h-14 shrink-0 items-center gap-1 border-b border-border",
            collapsed ? "justify-center px-0" : "justify-between px-3",
          )}
        >
          {!collapsed && (
            <>
              <Link
                href={base}
                className="flex min-w-0 items-center gap-3 font-heading text-sm font-bold text-foreground transition-colors hover:text-primary"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <LayoutDashboard className="size-4" aria-hidden />
                </span>
                <span className="truncate">{t.title}</span>
              </Link>
              <span className="ml-auto" />
            </>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={
              collapsed ? t.expandSidebarShortcut : t.collapseSidebarShortcut
            }
            title={
              collapsed ? t.expandSidebarShortcut : t.collapseSidebarShortcut
            }
            className={cn(
              "shrink-0 text-muted-foreground",
              collapsed && "mx-auto",
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" aria-hidden />
            ) : (
              <PanelLeftClose className="size-4" aria-hidden />
            )}
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <nav
            aria-label={t.tools}
            className={cn("flex flex-col gap-1", collapsed && "items-center")}
          >
            {renderNavLink(base, t.title, LayoutDashboard, {
              tooltip: collapsed,
            })}
            {mainNav.map((item) => (
              <Fragment key={item.key}>
                {renderNavLink(item.href, item.label, item.icon, {
                  tooltip: collapsed,
                })}
              </Fragment>
            ))}

            {collapsed ? (
              configNav.map((item) => (
                <Fragment key={item.key}>
                  {renderNavLink(item.href, item.label, item.icon, {
                    tooltip: collapsed,
                  })}
                </Fragment>
              ))
            ) : (
              <div className="mt-3 w-full">
                <button
                  type="button"
                  onClick={() => setConfigOpen((v) => !v)}
                  aria-expanded={configOpen}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                >
                  <Settings2 className="size-4" aria-hidden />
                  <span className="flex-1 truncate text-left">{t.navConfig}</span>
                  <ChevronRight
                    className={cn(
                      "size-4 transition-transform duration-200",
                      configOpen && "rotate-90",
                    )}
                    aria-hidden
                  />
                </button>
                {configOpen && (
                  <div className="mt-1 flex flex-col gap-1">
                    {configNav.map((item) => (
                      <Fragment key={item.key}>
                        {renderNavLink(item.href, item.label, item.icon)}
                      </Fragment>
                    ))}
                  </div>
                )}
              </div>
            )}
          </nav>
        </div>
        {userFooter}
      </aside>
    </TooltipProvider>
  );
}

function SignOutItem({ label }: { label: string }) {
  const router = useRouter();
  return (
    <DropdownMenuItem
      onClick={() => {
        void signOut().then(() => router.refresh());
      }}
    >
      <LogOut aria-hidden />
      {label}
    </DropdownMenuItem>
  );
}
