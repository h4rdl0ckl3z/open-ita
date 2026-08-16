"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  BookOpenText,
  ChevronRight,
  FolderOpen,
  History,
  LayoutDashboard,
  LayoutTemplate,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  ScrollText,
  Settings2,
} from "lucide-react";

import {
  SIDEBAR_RESET_EVENT,
  SIDEBAR_TOGGLE_EVENT,
} from "@/components/admin/AdminKeyboardShortcuts";
import { NavUser } from "@/components/admin/nav-user";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/admin/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/admin/sidebar";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";

/** localStorage key for the Configuration group open/closed state. */
const CONFIG_OPEN_KEY = "open-ita:admin-config-open";

/**
 * Admin sidebar content built on the official shadcn `sidebar-07` block
 * (`npx shadcn@latest add -p src/components/admin sidebar-07`). Desktop
 * collapses to an icon rail (`Sidebar` with `collapsible="icon"` — labels
 * become tooltips); mobile becomes a Sheet. The main tools sit in a flat
 * group, the "Configuration" group is a collapsible (open state persisted
 * in localStorage), and the signed-in user lives in a `NavUser` footer
 * dropdown. Keyboard shortcuts (`[`/`]`) and the settings-page reset are
 * wired through the shared custom events.
 */
export function AppSidebar({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const t = dict.admin.dashboard;
  const base = `/${lang}/admin`;
  const pathname = usePathname();
  const { state, toggleSidebar, setOpen } = useSidebar();
  const collapsed = state === "collapsed";

  // Persisted per-browser (localStorage): whether the "Configuration" group
  // is expanded. Applied after mount (two-pass) so the server render always
  // matches the client's first render; `configHydratedRef` makes the write
  // effect skip its first run so it never overwrites the stored value before
  // the read applies it.
  const [configOpen, setConfigOpen] = useState(true);
  const configHydratedRef = useRef(false);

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
  // the sidebar; the settings-page reset restores defaults (expanded, config
  // group open).
  useEffect(() => {
    const onToggle = () => toggleSidebar();
    const onReset = () => {
      setOpen(true);
      setConfigOpen(true);
    };
    window.addEventListener(SIDEBAR_TOGGLE_EVENT, onToggle);
    window.addEventListener(SIDEBAR_RESET_EVENT, onReset);
    return () => {
      window.removeEventListener(SIDEBAR_TOGGLE_EVENT, onToggle);
      window.removeEventListener(SIDEBAR_RESET_EVENT, onReset);
    };
  }, [toggleSidebar, setOpen]);

  const isActive = (href: string) => {
    if (href === base) return pathname === href || pathname === `${href}/`;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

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
      {
        key: "eservice-stats",
        href: `${base}/eservices/statistics`,
        label: t.toolEServiceStats,
        icon: BarChart3,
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

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-border bg-background print:hidden"
    >
      <SidebarHeader>
        <div className="flex h-14 shrink-0 items-center gap-1 border-b border-border px-2 group-data-[collapsible=icon]:justify-center">
          <Link
            href={base}
            className="flex min-w-0 items-center gap-3 font-heading text-sm font-bold text-foreground transition-colors hover:text-primary group-data-[collapsible=icon]:hidden"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LayoutDashboard className="size-4" aria-hidden />
            </span>
            <span className="truncate">{t.title}</span>
          </Link>
          <span className="ml-auto group-data-[collapsible=icon]:hidden" />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            aria-label={
              collapsed ? t.expandSidebarShortcut : t.collapseSidebarShortcut
            }
            title={
              collapsed ? t.expandSidebarShortcut : t.collapseSidebarShortcut
            }
            className="shrink-0 text-muted-foreground"
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" aria-hidden />
            ) : (
              <PanelLeftClose className="size-4" aria-hidden />
            )}
          </Button>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* Main tools */}
        <SidebarGroup>
          <SidebarGroupLabel>{t.tools}</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={isActive(base)}
                tooltip={t.title}
                render={<Link href={base} />}
              >
                <LayoutDashboard aria-hidden />
                <span>{t.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            {mainNav.map((item) => (
              <SidebarMenuItem key={item.key}>
                <SidebarMenuButton
                  isActive={isActive(item.href)}
                  tooltip={item.label}
                  render={<Link href={item.href} />}
                >
                  <item.icon aria-hidden />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>

        {/* Configuration group (collapsible, persisted) */}
        <Collapsible
          open={configOpen}
          onOpenChange={setConfigOpen}
          className="group/collapsible"
        >
          <SidebarGroup>
            <SidebarGroupLabel
              render={
                <CollapsibleTrigger className="cursor-pointer select-none" />
              }
            >
              {t.navConfig}
              <ChevronRight
                className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90"
                aria-hidden
              />
            </SidebarGroupLabel>
            <CollapsibleContent>
              <SidebarMenu>
                {configNav.map((item) => (
                  <SidebarMenuItem key={item.key}>
                    <SidebarMenuButton
                      isActive={isActive(item.href)}
                      tooltip={item.label}
                      render={<Link href={item.href} />}
                    >
                      <item.icon aria-hidden />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>
      </SidebarContent>

      <SidebarFooter>
        <NavUser dict={dict} lang={lang} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
