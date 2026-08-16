"use client";

import { useEffect, useMemo, useSyncExternalStore, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDashed,
  FileDown,
  Search,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getLocalizedText } from "@/lib/i18n-utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { itaCodeSlug } from "@/lib/categories";
import { ITA_GROUP_ORDER } from "@/lib/nav-link";
import { itaDocUrl, navUrl, siteUrl } from "@/lib/nav-url";
import { cn } from "@/lib/utils";
import type { ItaGroup, ItaIndicator, ItaStatus } from "@/types/ita";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

const GROUP_KEYS: ItaGroup[] = ITA_GROUP_ORDER;

// --- URL-hash store (client only) --------------------------------------------
// The group tabs are deep-linkable via a `#group-<key>` URL hash (e.g.
// /ita-portal#group-hr). The hash is tracked with useSyncExternalStore
// (server snapshot = empty) and the Tabs are remounted with the hash as their
// key, mirroring the SearchBox URL-keyed remount pattern — never state-sync'd
// via setState-in-effect.
function hashSubscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function hashGetSnapshot(): string {
  return window.location.hash;
}

function hashGetServerSnapshot(): string {
  return "";
}

/** "#group-hr" → "hr" (validated against GROUP_KEYS); null otherwise. */
function groupFromHash(hash: string): ItaGroup | null {
  if (!hash.startsWith("#group-")) return null;
  const key = hash.slice("#group-".length);
  return (GROUP_KEYS as string[]).includes(key) ? (key as ItaGroup) : null;
}

/** Status badge colours (progress bars use the score instead). */
const STATUS_STYLES: Record<ItaStatus, string> = {
  published:
    "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 dark:text-emerald-300",
  preparing: "bg-gold/15 text-gold-foreground ring-gold/40 dark:text-gold",
  pending: "bg-muted text-muted-foreground ring-border dark:text-muted-foreground",
};

/** Progress-bar colour by disclosure score (WCAG-friendly on both themes). */
function scoreBarClass(score: number): string {
  if (score >= 80) return "bg-emerald-500";
  if (score >= 60) return "bg-gold";
  return "bg-amber-500";
}

function StatusBadge({ status, label }: { status: ItaStatus; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ring-1",
        STATUS_STYLES[status],
      )}
    >
      {label}
    </span>
  );
}

export function ItaDashboard({
  dict,
  lang,
  indicators,
  componentProgress,
}: {
  dict: Dictionary;
  lang: Locale;
  indicators: ItaIndicator[];
  /** Published/total data-component counts per indicator code (O-code). */
  componentProgress?: Record<
    string,
    { published: number; total: number }
  >;
}) {
  const statusLabel: Record<ItaStatus, string> = {
    published: dict.ita.published,
    preparing: dict.ita.preparing,
    pending: dict.ita.pending,
  };

  // Deep-linked group from a `#group-<key>` URL hash (e.g. /ita-portal#group-hr).
  const hash = useSyncExternalStore(
    hashSubscribe,
    hashGetSnapshot,
    hashGetServerSnapshot,
  );
  const hashGroup = groupFromHash(hash);

  // When arriving with a group anchor (or switching groups via the header
  // menu while already on the portal), bring the dashboard into view. Only
  // DOM scrolling here — never state (the tab itself is remounted below).
  useEffect(() => {
    if (!hashGroup) return;
    const section = document.getElementById("ita");
    if (!section) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    section.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [hashGroup]);

  // ── Client-side filter + search (lives on the /ita-portal page) ────────
  const [statusFilter, setStatusFilter] = useState<ItaStatus | "all">("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return indicators.filter((indicator) => {
      if (statusFilter !== "all" && indicator.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        indicator.itaCode.toLowerCase().includes(q) ||
        getLocalizedText(indicator.title, lang).toLowerCase().includes(q)
      );
    });
  }, [indicators, statusFilter, query, lang]);

  const byGroup = (group: ItaGroup) => filtered.filter((i) => i.group === group);

  const total = indicators.length;
  const publishedCount = indicators.filter((i) => i.status === "published").length;
  const preparingCount = indicators.filter((i) => i.status === "preparing").length;
  const pendingCount = indicators.filter((i) => i.status === "pending").length;
  const avgScore =
    total > 0
      ? Math.round((indicators.reduce((sum, i) => sum + i.score, 0) / total) * 10) /
        10
      : 0;

  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);

  // Aggregate the per-indicator component checklists into one dashboard stat:
  // the total number of published องค์ประกอบด้านข้อมูล across all indicators
  // (published / total over every entry `componentProgress` has).
  const componentEntries = Object.values(componentProgress ?? {});
  const componentsPublishedTotal = componentEntries.reduce(
    (sum, entry) => sum + entry.published,
    0,
  );
  const componentsTotal = componentEntries.reduce(
    (sum, entry) => sum + entry.total,
    0,
  );

  // Per-indicator breakdown behind the components summary stat — which
  // indicator codes contribute which published/total counts (shown when the
  // card's chevron is expanded).
  const [componentsOpen, setComponentsOpen] = useState(false);
  const breakdownRows = useMemo(
    () =>
      Object.entries(componentProgress ?? {})
        .map(([code, entry]) => {
          const indicator = indicators.find((i) => i.itaCode === code);
          return {
            code,
            title: getLocalizedText(indicator?.title, lang),
            published: entry.published,
            total: entry.total,
            pct:
              entry.total > 0
                ? Math.round((entry.published / entry.total) * 100)
                : 0,
          };
        })
        .sort((a, b) =>
          a.code.localeCompare(b.code, undefined, { numeric: true }),
        ),
    [componentProgress, indicators, lang],
  );

  const summary: {
    label: string;
    value: string;
    pct: number;
    dot: string;
    bar: string;
    expandable?: boolean;
  }[] = [
    {
      label: dict.ita.summary.published,
      value: `${publishedCount}${total ? `/${total}` : ""}`,
      pct: pct(publishedCount),
      dot: "bg-emerald-500",
      bar: "bg-emerald-500",
    },
    {
      label: dict.ita.summary.preparing,
      value: `${preparingCount}${total ? `/${total}` : ""}`,
      pct: pct(preparingCount),
      dot: "bg-gold",
      bar: "bg-gold",
    },
    {
      label: dict.ita.summary.pending,
      value: `${pendingCount}${total ? `/${total}` : ""}`,
      pct: pct(pendingCount),
      dot: "bg-muted-foreground/40",
      bar: "bg-muted-foreground/40",
    },
    {
      label: dict.ita.summary.avgScore,
      value: `${avgScore}/100`,
      pct: Math.round(avgScore),
      dot: "bg-primary",
      bar: "bg-primary",
    },
    {
      label: dict.ita.summary.componentsSummary,
      value: `${componentsPublishedTotal}/${componentsTotal}`,
      pct:
        componentsTotal > 0
          ? Math.round((componentsPublishedTotal / componentsTotal) * 100)
          : 0,
      dot: "bg-teal-500",
      bar: "bg-teal-500",
      expandable: true,
    },
  ];

  const filtering = statusFilter !== "all" || query.trim() !== "";

  return (
    <section id="ita" className="scroll-mt-28 border-y border-border/70 bg-muted/50">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground dark:text-gold uppercase">
              {dict.ita.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {dict.ita.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {dict.ita.subtitle}
            </p>
          </div>
          <Button asChild variant="outline" className="w-full shrink-0 sm:w-fit">
            <Link href={navUrl("ita", lang)}>
              <FileDown data-icon="inline-start" aria-hidden />
              {dict.ita.cta}
            </Link>
          </Button>
        </div>

        {/* Summary strip — counts + share of total with a mini progress bar.
            Cards are containers so their internals can adapt to the actual
            card width (2-up on phones, 4-up on desktop). */}
        <dl className="mt-10 grid grid-cols-2 gap-4 @container sm:grid-cols-3 lg:grid-cols-5">
          {summary.map((item) => (
            <div
              key={item.label}
              className="min-w-0 rounded-xl border border-border bg-card px-3.5 py-3.5 @max-[10rem]:px-3 @max-[10rem]:py-3 sm:px-5 sm:py-4"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden
                  className={cn("size-2.5 shrink-0 rounded-full", item.dot)}
                />
                <dt className="min-w-0 truncate text-xs font-medium text-muted-foreground">
                  {item.label}
                </dt>
                {item.expandable && breakdownRows.length > 0 && (
                  /* Floating breakdown — the per-indicator list opens in a
                     portaled popover anchored to this chevron, so the summary
                     card (and its grid row) keeps its height. */
                  <Popover
                    open={componentsOpen}
                    onOpenChange={setComponentsOpen}
                  >
                    <PopoverTrigger
                      id="components-breakdown-toggle"
                      aria-label={dict.ita.summary.componentsBreakdownToggle}
                      className={cn(
                        "ml-auto flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary",
                        componentsOpen && "bg-muted text-foreground",
                      )}
                    >
                      <ChevronDown
                        aria-hidden
                        className={cn(
                          "size-3.5 transition-transform duration-200",
                          componentsOpen && "rotate-180",
                        )}
                      />
                    </PopoverTrigger>
                    <PopoverContent
                      side="bottom"
                      align="end"
                      sideOffset={8}
                      className="max-h-[60vh] w-72 gap-1 overflow-y-auto p-3"
                    >
                      <p className="px-1 text-xs font-semibold text-muted-foreground">
                        {item.label}
                      </p>
                      <div className="mt-1 space-y-2.5">
                        {breakdownRows.map((row) => (
                          /* Each row jumps straight to the indicator's detail
                             page (`/[lang]/ita/[code]`), where the
                             data-component evidence links are listed. */
                          <Link
                            key={row.code}
                            href={itaDocUrl(lang, itaCodeSlug(row.code))}
                            className="group -mx-1 block rounded-md px-1 py-1 transition-colors hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
                                {row.code}
                              </span>
                              <span className="truncate text-xs text-foreground group-hover:underline">
                                {row.title}
                              </span>
                              <span className="ml-auto shrink-0 text-xs font-semibold tabular-nums text-muted-foreground">
                                {row.published}/{row.total}
                              </span>
                            </div>
                            <div
                              role="progressbar"
                              aria-valuenow={row.pct}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-label={`${row.code} — ${item.label}`}
                              className="mt-1 h-1 overflow-hidden rounded-full bg-muted"
                            >
                              <div
                                className={cn(
                                  "h-full rounded-full",
                                  row.published > 0
                                    ? "bg-emerald-500"
                                    : "bg-muted-foreground/30",
                                )}
                                style={{ width: `${row.pct}%` }}
                              />
                            </div>
                          </Link>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                )}
              </div>
              <dd className="mt-2 flex items-baseline gap-2 @max-[10rem]:flex-col @max-[10rem]:gap-0.5">
                <span className="font-heading text-lg font-bold text-foreground sm:text-xl">
                  {item.value}
                </span>
                <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                  {item.pct}%
                </span>
              </dd>
              <div
                role="progressbar"
                aria-valuenow={item.pct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuetext={`${item.value} (${item.pct}%)`}
                aria-label={item.label}
                className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className={cn("h-full rounded-full", item.bar)}
                  style={{ width: `${item.pct}%` }}
                />
              </div>
            </div>
          ))}
        </dl>

        {/* Filter + search — client-side, keeps the user on the homepage */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div
            role="group"
            aria-label={dict.ita.summary.filterLabel}
            className="no-scrollbar -mx-4 flex items-center gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0"
          >
            {(["all", "published", "preparing", "pending"] as const).map(
              (value) => {
                const active = statusFilter === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setStatusFilter(value)}
                    aria-pressed={active}
                    className={cn(
                      "h-8 shrink-0 cursor-pointer rounded-full px-3.5 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-1 focus-visible:outline-none",
                      active
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "border border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                    )}
                  >
                    {value === "all" ? dict.ita.summary.all : statusLabel[value]}
                  </button>
                );
              },
            )}
          </div>

          <div className="flex h-10 w-full shrink-0 items-center overflow-hidden rounded-full border border-border bg-card shadow-sm transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25 sm:w-64">
            <Search className="ml-3 size-4 shrink-0 text-muted-foreground" aria-hidden />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={dict.ita.summary.searchPlaceholder}
              aria-label={dict.ita.summary.searchPlaceholder}
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={dict.ita.summary.searchClear}
                className="mr-1.5 flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            )}
          </div>
        </div>

        {/* Tabs — line variant. On phones, every tab has a fixed, touch-safe
            width: this prevents flexbox from shrinking the Thai labels into
            unreadable slivers. The row scrolls horizontally with snap points;
            from `sm` up, tabs return to an equal-width full-row layout. */}
        {/* Remount on hash change so a `#group-<key>` URL hash opens its tab
            (key = the deep-linked group, else the default). Tab clicks keep
            the URL in sync via replaceState so the state stays shareable. */}
        <Tabs
          key={hashGroup ?? "basic"}
          defaultValue={hashGroup ?? "basic"}
          // replaceState deliberately (no hashchange event) so manual tab
          // clicks don't re-trigger the scroll effect above; header-menu
          // links still fire hashchange and remount the tabs correctly.
          onValueChange={(value) => {
            if (!(GROUP_KEYS as string[]).includes(value)) return;
            const url = new URL(window.location.href);
            url.hash = `group-${value}`;
            window.history.replaceState(null, "", url);
          }}
          className="mt-10"
        >
          <TabsList
            variant="line"
            // `group-data-horizontal/tabs:h-auto` and `data-[variant=line]:rounded-xl`
            // use the same variant prefixes as the shadcn base classes so
            // tailwind-merge dedupes them (the base forces h-8 + rounded-none).
            className="no-scrollbar group-data-horizontal/tabs:!h-auto !grid !w-full !grid-flow-col !auto-cols-[9.5rem] !justify-start gap-2 overflow-x-auto overscroll-x-contain border border-border/70 bg-muted/50 px-3 py-2 scroll-px-3 snap-x snap-mandatory [-webkit-overflow-scrolling:touch] data-[variant=line]:rounded-xl sm:!flex sm:!auto-cols-auto sm:!justify-center"
          >
            {GROUP_KEYS.map((group) => (
              <TabsTrigger
                key={group}
                value={group}
                className="h-auto !w-auto !min-w-0 !flex-none snap-start snap-always flex-col gap-0.5 rounded-xl px-3 py-2.5 text-muted-foreground transition-colors hover:text-foreground sm:!flex-1 group-data-[variant=line]/tabs-list:data-[state=active]:border-border/80 group-data-[variant=line]/tabs-list:data-[state=active]:bg-card group-data-[variant=line]/tabs-list:data-[state=active]:text-foreground group-data-[variant=line]/tabs-list:data-[state=active]:shadow-sm dark:group-data-[variant=line]/tabs-list:data-[state=active]:border-border/80 dark:group-data-[variant=line]/tabs-list:data-[state=active]:bg-card dark:group-data-[variant=line]/tabs-list:data-[state=active]:text-foreground dark:group-data-[variant=line]/tabs-list:data-[state=active]:shadow-black/20"
              >
                <span className="text-center text-sm leading-tight font-semibold">
                  {dict.ita.groups[group].label}
                </span>
                <span className="text-center text-[10px] font-normal tracking-wide text-muted-foreground">
                  {dict.ita.groups[group].range}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>

          {GROUP_KEYS.map((group) => {
            const groupIndicators = byGroup(group);
            return (
              // `@container` makes the card grid switch 1→2 columns by the
              // content column's own width (≈610px+) instead of the viewport,
              // so tablets get a 2-up layout earlier.
              <TabsContent
                key={group}
                value={group}
                className="mt-6 @container"
              >
                <div className="mb-5 flex items-baseline justify-between gap-3">
                  <p className="text-sm text-muted-foreground">
                    {dict.ita.groups[group].desc}
                  </p>
                  {filtering && (
                    <span className="shrink-0 text-xs font-semibold tabular-nums text-muted-foreground">
                      {groupIndicators.length} {dict.ita.summary.count}
                    </span>
                  )}
                </div>
                {groupIndicators.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-10 text-center">
                    <p className="text-sm font-medium text-foreground">
                      {dict.ita.summary.empty}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {dict.ita.summary.emptyHint}
                    </p>
                  </div>
                ) : (
                  // @xl = 36rem container → 2-up once the content column is
                  // wide enough (~610px viewport), earlier than md:grid-cols-2.
                  <div className="grid gap-4 @xl:grid-cols-2">
                    {groupIndicators.map((indicator) => (
                      <IndicatorCard
                        key={indicator.itaCode}
                        indicator={indicator}
                        lang={lang}
                        dict={dict}
                        statusLabel={statusLabel[indicator.status]}
                        progress={componentProgress?.[indicator.itaCode]}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>
            );
          })}
        </Tabs>
      </div>
    </section>
  );
}

function IndicatorCard({
  indicator,
  lang,
  dict,
  statusLabel,
  progress,
}: {
  indicator: ItaIndicator;
  lang: Locale;
  dict: Dictionary;
  statusLabel: string;
  progress?: { published: number; total: number };
}) {
  // Show the published/total count whenever the indicator has a checklist
  // (`total > 0`) — including 0 published yet, so “0/N” is visible instead
  // of the line disappearing. Indicators without any checklist keep nothing.
  const showProgress = Boolean(progress && progress.total > 0);
  const componentsPct =
    progress && progress.total > 0
      ? Math.round((progress.published / progress.total) * 100)
      : 0;
  return (
    <Link
      href={itaDocUrl(lang, itaCodeSlug(indicator.itaCode))}
      className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card p-5 shadow-sm transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10"
    >
      {/* Gold accent line on hover — matches the e-Service cards */}
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-gold to-primary transition-transform duration-300 group-hover:scale-x-100"
      />
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Badge
            variant="outline"
            className="shrink-0 rounded-md font-mono text-[11px]"
          >
            {indicator.itaCode}
          </Badge>
          <p className="text-sm leading-snug font-medium text-foreground">
            {getLocalizedText(indicator.title, lang)}
          </p>
        </div>
        <StatusBadge status={indicator.status} label={statusLabel} />
      </div>
      {showProgress && progress && (
        <div className="mt-3 flex items-center gap-2 text-xs font-medium text-muted-foreground">
          {progress.published > 0 ? (
            <span className="flex min-w-0 items-center gap-1.5">
              {/* A green check once at least one component is published. */}
              <CheckCircle2
                className="size-3.5 shrink-0 text-emerald-500"
                aria-hidden
              />
              <span className="whitespace-nowrap tabular-nums">
                {progress.published}/{progress.total}
              </span>
              <span className="truncate">
                {progress.published === progress.total
                  ? dict.ita.summary.componentsAllPublished
                  : dict.ita.summary.componentsPublished}
              </span>
            </span>
          ) : (
            /* 0/N — the count row opens a hint popover pointing staff at the
               editor (`/[lang]/[itaId]`) where component statuses are marked
               published. A Popover (not a Tooltip) so it opens on tap/click
               as well as hover — tooltips are disabled on touch devices.
               `openOnHover` adds the hover behavior; click toggles it.
               Clicks are stopped from bubbling so tapping the row shows the
               hint instead of navigating the card link. The popover content
               is portaled out of the card's own anchor, so its editor link
               stays valid HTML. */
            <Popover>
              <PopoverTrigger
                id={`ita-components-tooltip-${indicator.itaCode}`}
                nativeButton={false}
                openOnHover
                delay={150}
                closeDelay={0}
                render={
                  <span
                    className="flex min-w-0 cursor-help items-center gap-1.5"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                    }}
                  />
                }
              >
                <CircleDashed
                  className="size-3.5 shrink-0 text-muted-foreground/60"
                  aria-hidden
                />
                <span className="whitespace-nowrap tabular-nums">
                  {progress.published}/{progress.total}
                </span>
                <span className="truncate">
                  {dict.ita.summary.componentsPublished}
                </span>
              </PopoverTrigger>
              <PopoverContent
                side="top"
                sideOffset={6}
                className="max-w-64 items-start gap-1.5 bg-foreground p-3 text-background"
              >
                <p className="leading-snug">
                  {dict.ita.summary.componentsTooltipTitle}
                </p>
                <Link
                  href={siteUrl(`/${itaCodeSlug(indicator.itaCode)}`, lang)}
                  className="inline-flex items-center gap-1 rounded-md bg-background/10 px-2 py-1 font-semibold underline-offset-2 transition-colors hover:bg-background/20 hover:underline"
                >
                  {dict.ita.summary.componentsTooltipEdit}
                  <ChevronRight className="size-3" aria-hidden />
                </Link>
              </PopoverContent>
            </Popover>
          )}
          {/* Mini bar — the published share of the data-component checklist,
              coloured like the icon (emerald once anything is published). */}
          <span
            role="progressbar"
            aria-valuenow={componentsPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${indicator.itaCode} — ${dict.ita.summary.componentsSummary}`}
            className="h-1.5 min-w-6 flex-1 overflow-hidden rounded-full bg-muted"
          >
            <span
              className={cn(
                "block h-full rounded-full",
                progress.published > 0
                  ? "bg-emerald-500"
                  : "bg-muted-foreground/30",
              )}
              style={{ width: `${componentsPct}%` }}
            />
          </span>
        </div>
      )}
      <div className="mt-auto flex items-center gap-3 pt-4">
        <div
          role="progressbar"
          aria-valuenow={indicator.score}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={indicator.itaCode}
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
        >
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              scoreBarClass(indicator.score),
            )}
            style={{ width: `${indicator.score}%` }}
          />
        </div>
        <span className="text-xs font-semibold tabular-nums text-muted-foreground">
          {indicator.score}
        </span>
      </div>
    </Link>
  );
}
