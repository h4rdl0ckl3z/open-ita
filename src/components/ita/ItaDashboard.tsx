"use client";

import { useEffect, useMemo, useSyncExternalStore, useState } from "react";
import Link from "next/link";
import { FileDown, Search, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { itaCodeSlug } from "@/lib/categories";
import { ITA_GROUP_ORDER } from "@/lib/nav-link";
import { itaDocUrl, navUrl } from "@/lib/nav-url";
import { cn } from "@/lib/utils";
import type { ItaGroup, ItaIndicator, ItaStatus } from "@/types/open-ita";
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
}: {
  dict: Dictionary;
  lang: Locale;
  indicators: ItaIndicator[];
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
        indicator.code.toLowerCase().includes(q) ||
        indicator.title[lang].toLowerCase().includes(q)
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

  const summary = [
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
        <dl className="mt-10 grid grid-cols-2 gap-4 @container lg:grid-cols-4">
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
                <dt className="text-xs font-medium text-muted-foreground">
                  {item.label}
                </dt>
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
                        key={indicator.code}
                        indicator={indicator}
                        lang={lang}
                        statusLabel={statusLabel[indicator.status]}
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
  statusLabel,
}: {
  indicator: ItaIndicator;
  lang: Locale;
  statusLabel: string;
}) {
  return (
    <Link
      href={itaDocUrl(lang, itaCodeSlug(indicator.code))}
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
            {indicator.code}
          </Badge>
          <p className="text-sm leading-snug font-medium text-foreground">
            {indicator.title[lang]}
          </p>
        </div>
        <StatusBadge status={indicator.status} label={statusLabel} />
      </div>
      <div className="mt-auto flex items-center gap-3 pt-4">
        <div
          role="progressbar"
          aria-valuenow={indicator.score}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={indicator.code}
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
