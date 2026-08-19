"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  BarChart3,
  Blocks,
  BookOpenText,
  ChevronRight,
  FileCheck2,
  FolderOpen,
  History,
  Inbox,
  Landmark,
  LayoutDashboard,
  LayoutTemplate,
  Menu,
  Network,
  Newspaper,
  Palette,
  ReceiptText,
  ScrollText,
  Settings2,
  ShieldCheck,
  Stamp,
  Users,
  MessageCircle,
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
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";

// ---------------------------------------------------------------------------
// Health status dot (color coded)
// ---------------------------------------------------------------------------
function HealthDot({ status }: { status?: string }) {
  const color =
    status === "healthy"
      ? "bg-green-500"
      : status === "degraded"
        ? "bg-yellow-500"
        : status === "down"
          ? "bg-red-500"
          : "bg-gray-400";
  return (
    <span
      className={`inline-block size-2 shrink-0 rounded-full ${color}`}
      title={
        status === "healthy"
          ? "Online"
          : status === "degraded"
            ? "Degraded"
            : status === "down"
              ? "Offline"
              : "Unknown"
      }
      aria-label={
        status === "healthy"
          ? "Online"
          : status === "degraded"
            ? "Degraded"
            : status === "down"
              ? "Offline"
              : "Unknown"
      }
    />
  );
}

// ---------------------------------------------------------------------------
// localStorage keys
// ---------------------------------------------------------------------------
const CONFIG_OPEN_KEY = "open-ita:admin-config-open";
const ESERVICES_OPEN_KEY = "open-ita:admin-eservices-open";

/**
 * Admin sidebar — with collapsible e-Services dropdown.
 *
 * e-Services group contains:
 *   - Management links (จัดการ, งานของฉัน, สถิติ)
 *   - Divider
 *   - 4 e-service systems with live health-dot indicators
 */
export function AppSidebar({
  dict,
  lang,
  userEmail,
}: {
  dict: Dictionary;
  lang: Locale;
  userEmail: string;
}) {
  const t = dict.admin.dashboard;
  const base = `/${lang}/admin`;
  const pathname = usePathname();
  const { toggleSidebar, setOpen } = useSidebar();

  // ── Config group state ────────────────────────────────────────────
  const [configOpen, setConfigOpen] = useState(true);
  const configHydratedRef = useRef(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        if (window.localStorage.getItem(CONFIG_OPEN_KEY) === "0") {
          setConfigOpen(false);
        }
      } catch {}
      configHydratedRef.current = true;
    });
  }, []);

  useEffect(() => {
    if (!configHydratedRef.current) return;
    try {
      window.localStorage.setItem(CONFIG_OPEN_KEY, configOpen ? "1" : "0");
    } catch {}
  }, [configOpen]);

  // ── e-Services group state ────────────────────────────────────────
  const [eservicesOpen, setEservicesOpen] = useState(true);
  const eservicesHydratedRef = useRef(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        if (window.localStorage.getItem(ESERVICES_OPEN_KEY) === "0") {
          setEservicesOpen(false);
        }
      } catch {}
      eservicesHydratedRef.current = true;
    });
  }, []);

  useEffect(() => {
    if (!eservicesHydratedRef.current) return;
    try {
      window.localStorage.setItem(
        ESERVICES_OPEN_KEY,
        eservicesOpen ? "1" : "0",
      );
    } catch {}
  }, [eservicesOpen]);

  // ── Health status polling (every 30 s) ──────────────────────────
  const [healthStatus, setHealthStatus] = useState<Record<string, string>>({});

  useEffect(() => {
    const HEALTH_POLL_MS = 30_000;

    async function fetchHealth(isInitial: boolean) {
      try {
        // First call uses the server cache; subsequent calls force a fresh check.
        const url = isInitial
          ? "/api/eservice-health"
          : "/api/eservice-health?refresh=true";
        const r = await fetch(url);
        const data = await r.json();
        const map: Record<string, string> = {};
        for (const s of data.services ?? []) {
          map[s.slug] = s.status;
        }
        setHealthStatus(map);
      } catch {
        // Ignore — stale dots are better than a crash.
      }
    }

    // Initial fetch (uses server-side cache)
    fetchHealth(true);

    // Subsequent polls force a fresh check so the server re-pings services.
    const id = setInterval(() => fetchHealth(false), HEALTH_POLL_MS);
    return () => clearInterval(id);
  }, []);

  // ── Keyboard shortcuts & reset ────────────────────────────────────
  useEffect(() => {
    const onToggle = () => toggleSidebar();
    const onReset = () => {
      setOpen(true);
      setConfigOpen(true);
      setEservicesOpen(true);
    };
    window.addEventListener(SIDEBAR_TOGGLE_EVENT, onToggle);
    window.addEventListener(SIDEBAR_RESET_EVENT, onReset);
    return () => {
      window.removeEventListener(SIDEBAR_TOGGLE_EVENT, onToggle);
      window.removeEventListener(SIDEBAR_RESET_EVENT, onReset);
    };
  }, [toggleSidebar, setOpen]);

  // ── Helpers ───────────────────────────────────────────────────────
  const isActive = (href: string) => {
    if (href === base) return pathname === href || pathname === `${href}/`;
    // Exact match for all items — avoids parent routes (e.g. /admin/eservices)
    // falsely matching sub-pages (e.g. /admin/eservices/submissions).
    return pathname === href;
  };

  // ── Navigation data ───────────────────────────────────────────────
  const mainNav = useMemo(
    () => [
      {
        key: "pages",
        href: `${base}/pages`,
        label: t.toolPages,
        icon: BookOpenText,
      },
      {
        key: "posts",
        href: `${base}/posts`,
        label: t.toolPosts,
        icon: Newspaper,
      },
      {
        key: "dynamic-pages",
        href: `${base}/dynamic-pages`,
        label: t.toolDynamicPages,
        icon: Blocks,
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
        key: "navigation",
        href: `${base}/navigation`,
        label: t.toolNavigation,
        icon: Menu,
      },
      {
        key: "org-chart",
        href: `${base}/org-chart`,
        label: t.toolOrgChart,
        icon: Network,
      },
      {
        key: "approval",
        href: `${base}/approval`,
        label: t.toolApproval,
        icon: FileCheck2,
      },
    ],
    [base, t],
  );

  /** Management links inside the e-Services dropdown. */
  const eserviceMgmtNav = useMemo(
    () => [
      {
        key: "eservices",
        href: `${base}/eservices`,
        label: t.toolEServices,
        icon: LayoutTemplate,
      },
      {
        key: "eservice-dashboard",
        href: `${base}/eservices/dashboard`,
        label: t.toolEServiceDashboard,
        icon: Inbox,
      },
      {
        key: "eservice-submissions",
        href: `${base}/eservices/submissions`,
        label: t.toolEServiceSubmissions,
        icon: FileCheck2,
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

  /** e-Service system catalog items with health-status dots. */
  const eserviceSystemNav = useMemo(
    () => [
      {
        key: "tax",
        href: `/${lang}/eservices/systems/tax`,
        label: "e-Tax",
        desc: "ชำระภาษี",
        icon: ReceiptText,
        slug: "tax",
      },
      {
        key: "permits",
        href: `/${lang}/eservices/systems/permits`,
        label: "e-Building",
        desc: "ใบอนุญาตก่อสร้าง",
        icon: Landmark,
        slug: "permits",
      },
      {
        key: "licenses",
        href: `/${lang}/eservices/systems/licenses`,
        label: "e-Licensing",
        desc: "ใบอนุญาตประกอบกิจการ",
        icon: Stamp,
        slug: "licenses",
      },
      {
        key: "certificates",
        href: `/${lang}/eservices/systems/certificates`,
        label: "e-Certificate",
        desc: "หนังสือรับรอง",
        icon: ShieldCheck,
        slug: "certificates",
      },
      {
        key: "chat",
        href: `${base}/chat`,
        label: "e-Chat",
        desc: "แชท Q&A",
        icon: MessageCircle,
        slug: "chat",
      },
    ],
    [base, lang],
  );

  const configNav = useMemo(
    () => [
      {
        key: "theme",
        href: `${base}/theme`,
        label: t.toolTheme,
        icon: Palette,
      },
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
      {
        key: "health",
        href: `${base}/health`,
        label: t.toolHealth,
        icon: Activity,
      },
      {
        key: "users",
        href: `${base}/users`,
        label: t.toolUsers,
        icon: Users,
      },
    ],
    [base, t],
  );

  // ── Render ────────────────────────────────────────────────────────
  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-border bg-background print:hidden"
    >
      {/* Header — app logo */}
      <SidebarHeader className="p-0">
        <div className="flex h-14 shrink-0 items-center border-b border-border px-2 group-data-[collapsible=icon]:justify-center">
          <Link
            href={base}
            className="flex min-w-0 items-center gap-3 font-heading text-sm font-bold text-foreground transition-colors hover:text-primary"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LayoutDashboard className="size-4" aria-hidden />
            </span>
            <span className="truncate group-data-[collapsible=icon]:hidden">
              {t.title}
            </span>
          </Link>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* ── Main tools ─────────────────────────────────────────────── */}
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

        {/* ── e-Services dropdown (collapsible, persisted) ────────────── */}
        <Collapsible
          open={eservicesOpen}
          onOpenChange={setEservicesOpen}
          className="group/collapsible"
        >
          <SidebarGroup>
            <SidebarGroupLabel
              render={
                <CollapsibleTrigger className="cursor-pointer select-none" />
              }
            >
              <LayoutTemplate className="size-4" aria-hidden />
              <span className="ml-1">e-Services</span>
              <ChevronRight
                className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90"
                aria-hidden
              />
            </SidebarGroupLabel>
            <CollapsibleContent>
              <SidebarMenu>
                {/* Management links */}
                {eserviceMgmtNav.map((item) => (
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

                {/* Divider */}
                <div className="my-1 border-t border-border" />

                {/* e-Service system catalog with health dots */}
                {eserviceSystemNav.map((item) => (
                  <SidebarMenuItem key={item.key}>
                    <SidebarMenuButton
                      isActive={isActive(item.href)}
                      tooltip={`${item.label} — ${item.desc}`}
                      render={<Link href={item.href} />}
                    >
                      <item.icon aria-hidden />
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span className="truncate">{item.label}</span>
                        <HealthDot status={healthStatus[item.slug]} />
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>

        {/* ── Configuration group (collapsible, persisted) ────────────── */}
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
        <NavUser dict={dict} userEmail={userEmail} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
