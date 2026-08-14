"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Accordion } from "@base-ui/react/accordion";
import {
  BadgeHelp,
  Building2,
  ChevronDown,
  FileText,
  HeartHandshake,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Scale,
  Search,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { itaCodeSlug } from "@/lib/categories";
import { itaDocUrl, siteUrl } from "@/lib/nav-url";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";
import type { ItaIndicator } from "@/types/open-ita";

/** The 8 disclosure categories from the ITA portal plan (docs/en/ita-indicators-plan.md §2). */
type ItaNavCategoryKey =
  | "basic"
  | "participation"
  | "procurement"
  | "hr"
  | "budget"
  | "governance"
  | "eservices"
  | "ethics";

interface ItaNavCategory {
  id: ItaNavCategoryKey;
  icon: LucideIcon;
  /** Canonical O-code order — the sidebar renders indicators in this order. */
  codes: string[];
}

function rangeCodes(start: number, end: number): string[] {
  return Array.from({ length: end - start + 1 }, (_, i) => `O${start + i}`);
}

const ITA_NAV_CATEGORIES: ItaNavCategory[] = [
  { id: "basic", icon: Building2, codes: rangeCodes(1, 9) },
  { id: "participation", icon: Users, codes: rangeCodes(10, 10) },
  { id: "procurement", icon: FileText, codes: rangeCodes(11, 17) },
  { id: "hr", icon: HeartHandshake, codes: rangeCodes(18, 22) },
  { id: "budget", icon: Wallet, codes: rangeCodes(23, 24) },
  { id: "governance", icon: ShieldCheck, codes: rangeCodes(25, 33) },
  { id: "eservices", icon: BadgeHelp, codes: rangeCodes(34, 38) },
  { id: "ethics", icon: Scale, codes: rangeCodes(39, 41) },
];

/** Categories that start expanded — the plan opens the most-used bands. */
const DEFAULT_OPEN: ItaNavCategoryKey[] = [
  "basic",
  "procurement",
  "governance",
];

/** /th/ita/o14 → "O14" (null outside the /ita zone). */
function activeCodeFromPath(pathname: string | null): string | null {
  const match = pathname?.match(/\/([oO]\d{1,2})$/);
  return match ? match[1].toUpperCase() : null;
}

/**
 * Link target for an indicator in the sidebar: its custom redirect URL when
 * one is set (a leading "/" is locale-prefixed, an absolute URL is kept),
 * otherwise the indicator's post page (`/ita/[code]` — the Tiptap-authored
 * body rendered by `ita/[code]/page.tsx`).
 */
function indicatorHref(indicator: ItaIndicator, lang: Locale): string {
  if (indicator.redirectUrl) {
    return indicator.redirectUrl.startsWith("/")
      ? siteUrl(indicator.redirectUrl, lang)
      : indicator.redirectUrl;
  }
  return itaDocUrl(lang, itaCodeSlug(indicator.code));
}

/**
 * ITA O1–O41 **Sidebar layout** — the site-wide app sidebar, mounted in the
 * root `[lang]/layout.tsx` around every routed page.
 *
 * Renders a two-column layout: a sticky, searchable accordion sidebar
 * (desktop) that collapses into a floating-button + left sheet drawer on
 * mobile, beside a `min-w-0` content column hosting the routed page. Each
 * indicator links to its `/ita/[code]` post page (or an optional per-
 * indicator `redirectUrl` override) and carries a readiness dot: green
 * (`published`) vs amber (`preparing`/`pending`).
 */
export function Sidebar({
  dict,
  lang,
  indicators,
  children,
}: {
  dict: Dictionary;
  lang: Locale;
  indicators: ItaIndicator[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userOpen, setUserOpen] = useState<ItaNavCategoryKey[]>(DEFAULT_OPEN);
  // Desktop collapse state (shadcn sidebar-07 collapsible="icon" pattern):
  // when true, the w-80 accordion sidebar shrinks to an icon-only rail.
  const [collapsed, setCollapsed] = useState(false);

  const byCode = useMemo(() => {
    const map = new Map<string, ItaIndicator>();
    indicators.forEach((indicator) => map.set(indicator.code, indicator));
    return map;
  }, [indicators]);

  const activeCode = activeCodeFromPath(pathname);
  const activeCategory =
    ITA_NAV_CATEGORIES.find((cat) =>
      cat.codes.includes(activeCode ?? ""),
    ) ?? null;

  /** Icon-rail click: expand the sidebar and open the tapped category. */
  const handleCategorySelect = (id: ItaNavCategoryKey) => {
    setCollapsed(false);
    setUserOpen((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  // Filtered categories + items. Items keep the category's canonical code
  // order; a search query narrows by code or localized title and drops
  // categories with no matches.
  const q = query.trim().toLowerCase();
  const visibleCategories = useMemo(
    () =>
      ITA_NAV_CATEGORIES.map((cat) => ({
        ...cat,
        items: cat.codes
          .map((code) => byCode.get(code))
          .filter((i): i is ItaIndicator => Boolean(i))
          .filter(
            (i) =>
              !q ||
              i.code.toLowerCase().includes(q) ||
              i.title[lang].toLowerCase().includes(q),
          ),
      })).filter((cat) => cat.items.length > 0),
    [byCode, q, lang],
  );

  const searching = q.length > 0;
  // Controlled accordion value: user toggles + the active route's category +
  // (while searching) every category with a match — so results are always
  // visible and clearing the search restores the user's open set.
  const openItems = useMemo(() => {
    const set = new Set(userOpen);
    if (activeCategory) set.add(activeCategory.id);
    if (searching) {
      visibleCategories.forEach((cat) => set.add(cat.id));
    }
    return [...set];
  }, [userOpen, activeCategory, searching, visibleCategories]);

  const menuProps = {
    dict,
    lang,
    query,
    onQueryChange: setQuery,
    onUserOpenChange: setUserOpen,
    openItems,
    visibleCategories,
    activeCode,
    onNavigate: () => setMobileOpen(false),
  };

  return (
    <div className="flex w-full min-h-[calc(100svh-6.625rem-1px)] flex-col lg:min-h-[calc(100svh-6.75rem-2px)] lg:flex-row">
      {/* Desktop sidebar — hidden below lg, sticky under the header. The
          sticky offset tracks the full header height (h-11 utility bar +
          lg:h-16 main bar + two 1px borders = 6.75rem + 2px); below lg the
          header is the h-14 main bar + mobile search row (h-10 + pb-2.5) +
          its 1px border = 6.625rem + 1px. Using rem keeps the offsets
          aligned with the A−/A+ font-scale controls. Collapses to an
          icon-only rail (shadcn sidebar-07 collapsible="icon" pattern). */}
      <aside
        className={cn(
          "hidden shrink-0 flex-col border-r border-border/70 bg-muted/30 transition-[width] duration-200 ease-in-out lg:sticky lg:top-[calc(6.75rem+2px)] lg:flex lg:h-[calc(100svh-6.75rem-2px)]",
          collapsed ? "w-16 lg:overflow-hidden" : "w-80 lg:overflow-y-auto",
        )}
      >
        {collapsed ? (
          <CollapsedNav
            dict={dict}
            activeCategory={activeCategory}
            onExpandCategory={handleCategorySelect}
            onExpand={() => setCollapsed(false)}
          />
        ) : (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-border/70 p-4">
              <h2 className="min-w-0 truncate text-sm font-bold tracking-tight text-foreground">
                {dict.itaNav.title}
              </h2>
              <div className="flex shrink-0 items-center gap-1.5">
                <Badge
                  variant="outline"
                  className="shrink-0 rounded-full text-[10px]"
                >
                  {indicators.length} {dict.itaNav.count}
                </Badge>
                <CollapseToggle
                  collapsed={false}
                  onToggle={() => setCollapsed(true)}
                  label={dict.itaNav.collapse}
                />
              </div>
            </div>
            <ItaNavMenuBody {...menuProps} />
          </>
        )}
        {/* Rail — the thin hover strip on the sidebar's right edge that
            toggles collapse/expand on click (sidebar-07 SidebarRail). */}
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={collapsed ? dict.itaNav.expand : dict.itaNav.collapse}
          className="absolute inset-y-0 right-0 z-20 w-1.5 cursor-pointer transition-colors hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary"
        />
      </aside>

      {/* Mobile floating button + left sheet drawer (< lg only) */}
      <div className="fixed bottom-[calc(6rem+env(safe-area-inset-bottom,0px))] left-4 z-40 sm:left-6 lg:hidden">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button
              size="lg"
              className="gap-2 rounded-full px-5 font-bold shadow-lg"
              aria-label={dict.itaNav.menu}
            >
              <Menu className="size-5" aria-hidden />
              {dict.itaNav.menu}
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="max-w-80 overflow-y-auto p-0"
            closeLabel={dict.nav.close}
          >
            <SheetHeader className="border-b border-border/70 p-4">
              <SheetTitle className="text-left text-base">
                {dict.itaNav.title}
              </SheetTitle>
            </SheetHeader>
            <ItaNavMenuBody {...menuProps} />
          </SheetContent>
        </Sheet>
      </div>

      {/* Content column — min-w-0 prevents the flexbox overflow bug when a
          page contains long tables or untruncatable text (plan §4.1). */}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Desktop collapse controls (shadcn sidebar-07 collapsible="icon" pattern)   */
/* -------------------------------------------------------------------------- */

/** Icon button that collapses/expands the desktop sidebar, with a tooltip. */
function CollapseToggle({
  collapsed,
  onToggle,
  label,
}: {
  collapsed: boolean;
  onToggle: () => void;
  label: string;
}) {
  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose;
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            onClick={onToggle}
            aria-label={label}
            className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary"
          />
        }
      >
        <Icon className="size-4" aria-hidden />
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

/**
 * Icon-only rail shown when the desktop sidebar is collapsed — one icon per
 * ITA category with a tooltip; the active route's category is highlighted.
 * Clicking a category expands the sidebar and opens that group.
 */
function CollapsedNav({
  dict,
  activeCategory,
  onExpandCategory,
  onExpand,
}: {
  dict: Dictionary;
  activeCategory: ItaNavCategory | null;
  onExpandCategory: (id: ItaNavCategoryKey) => void;
  onExpand: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-center border-b border-border/70 py-2">
        <CollapseToggle collapsed onToggle={onExpand} label={dict.itaNav.expand} />
      </div>
      <nav
        className="flex flex-1 flex-col items-center gap-1.5 py-3"
        aria-label={dict.itaNav.title}
      >
        {ITA_NAV_CATEGORIES.map((cat) => {
          const label = dict.itaNav.categories[cat.id].label;
          const isActive = activeCategory?.id === cat.id;
          return (
            <Tooltip key={cat.id}>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    onClick={() => onExpandCategory(cat.id)}
                    aria-label={label}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex size-10 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  />
                }
              >
                <cat.icon className="size-5" aria-hidden />
              </TooltipTrigger>
              <TooltipContent side="right">
                {label}
                <span className="ml-1 font-mono text-[10px] opacity-70">
                  {dict.itaNav.categories[cat.id].range}
                </span>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </nav>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Menu body — shared by the desktop sidebar and the mobile drawer             */
/* -------------------------------------------------------------------------- */

function ItaNavMenuBody({
  dict,
  lang,
  query,
  onQueryChange,
  onUserOpenChange,
  openItems,
  visibleCategories,
  activeCode,
  onNavigate,
}: {
  dict: Dictionary;
  lang: Locale;
  query: string;
  onQueryChange: (value: string) => void;
  onUserOpenChange: (value: ItaNavCategoryKey[]) => void;
  openItems: ItaNavCategoryKey[];
  visibleCategories: (ItaNavCategory & {
    items: ItaIndicator[];
  })[];
  activeCode: string | null;
  onNavigate: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 p-3">
      {/* Search — filters indicator codes/names live */}
      <div className="relative">
        <Search
          className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={dict.itaNav.searchPlaceholder}
          aria-label={dict.itaNav.searchPlaceholder}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          className="h-9 w-full rounded-lg border border-border bg-background pr-8 pl-9 text-sm text-foreground shadow-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/25"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            aria-label={dict.itaNav.searchClear}
            className="absolute top-1/2 right-1.5 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        )}
      </div>

      {visibleCategories.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border px-4 py-8 text-center">
          <p className="text-sm font-medium text-foreground">
            {dict.itaNav.empty}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {dict.itaNav.emptyHint}
          </p>
        </div>
      ) : (
        <Accordion.Root
          value={openItems}
          onValueChange={(value) => onUserOpenChange(value as ItaNavCategoryKey[])}
          className="flex w-full flex-col gap-1.5"
        >
          {visibleCategories.map((cat) => (
            <Accordion.Item
              key={cat.id}
              value={cat.id}
              className="overflow-hidden rounded-lg border border-border/60 bg-card shadow-sm"
            >
              <Accordion.Header>
                <Accordion.Trigger className="group flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary">
                  <span className="flex min-w-0 items-center gap-2">
                    <cat.icon
                      className="size-4 shrink-0 text-primary"
                      aria-hidden
                    />
                    <span className="truncate">
                      {dict.itaNav.categories[cat.id].label}
                    </span>
                    <span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
                      {dict.itaNav.categories[cat.id].range}
                    </span>
                  </span>
                  <ChevronDown
                    className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[panel-open]:rotate-180"
                    aria-hidden
                  />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Panel className="pb-1.5 pr-1.5 pl-3">
                <div className="flex flex-col gap-0.5">
                  {cat.items.map((indicator) => {
                    const href = indicatorHref(indicator, lang);
                    const isActive = activeCode === indicator.code;
                    const ready = indicator.status === "published";
                    return (
                      <Link
                        key={indicator.code}
                        href={href}
                        onClick={onNavigate}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary",
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Badge
                            variant={isActive ? "secondary" : "outline"}
                            className="shrink-0 rounded-md font-mono text-[10px] font-bold"
                          >
                            {indicator.code}
                          </Badge>
                          <span className="truncate">
                            {indicator.title[lang]}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center">
                          <span
                            aria-hidden
                            className={cn(
                              "size-2 rounded-full ring-2",
                              ready
                                ? "bg-emerald-500 ring-emerald-500/20"
                                : "bg-amber-500 ring-amber-500/20",
                            )}
                          />
                          <span className="sr-only">
                            {ready ? dict.itaNav.ready : dict.itaNav.pending}
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </Accordion.Panel>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      )}
    </div>
  );
}
