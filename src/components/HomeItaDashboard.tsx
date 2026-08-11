import Link from "next/link";
import { FileDown } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type { ItaGroup, ItaIndicator, ItaStatus } from "@/types/open-ita";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

const GROUP_KEYS: ItaGroup[] = ["basic", "procurement", "hr", "integrity"];

const STATUS_STYLES: Record<
  ItaStatus,
  { badge: string; bar: string }
> = {
  published: {
    badge:
      "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 dark:text-emerald-400",
    bar: "bg-emerald-500",
  },
  preparing: {
    badge:
      "bg-gold/15 text-gold-foreground ring-gold/40 dark:text-gold",
    bar: "bg-gold",
  },
  pending: {
    badge:
      "bg-muted text-muted-foreground ring-border dark:text-muted-foreground",
    bar: "bg-muted-foreground/40",
  },
};

function StatusBadge({ status, label }: { status: ItaStatus; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ring-1",
        STATUS_STYLES[status].badge,
      )}
    >
      {label}
    </span>
  );
}

export function HomeItaDashboard({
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

  const byGroup = (group: ItaGroup) => indicators.filter((i) => i.group === group);

  const publishedCount = indicators.filter((i) => i.status === "published").length;
  const preparingCount = indicators.filter((i) => i.status === "preparing").length;
  const pendingCount = indicators.filter((i) => i.status === "pending").length;
  const avgScore =
    indicators.length > 0
      ? Math.round(
          (indicators.reduce((sum, i) => sum + i.score, 0) / indicators.length) * 10,
        ) / 10
      : 0;

  const summary = [
    { label: dict.ita.summary.published, value: publishedCount, dot: "bg-emerald-500" },
    { label: dict.ita.summary.preparing, value: preparingCount, dot: "bg-gold" },
    { label: dict.ita.summary.pending, value: pendingCount, dot: "bg-muted-foreground/40" },
    { label: dict.ita.summary.avgScore, value: `${avgScore}/100`, dot: "bg-primary" },
  ];

  return (
    <section id="ita" className="scroll-mt-24 border-y border-border/70 bg-muted/50">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase">
              {dict.ita.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {dict.ita.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {dict.ita.subtitle}
            </p>
          </div>
          <Button asChild variant="outline" className="w-fit shrink-0">
            <Link href={`/${lang}/ita`}>
              <FileDown data-icon="inline-start" aria-hidden />
              {dict.ita.cta}
            </Link>
          </Button>
        </div>

        {/* Summary strip */}
        <dl className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {summary.map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-xl border border-border bg-card px-6 py-4"
            >
              <span
                aria-hidden
                className={cn("size-2.5 shrink-0 rounded-full", item.dot)}
              />
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  {item.label}
                </dt>
                <dd className="font-heading text-xl font-bold text-foreground">
                  {item.value}
                </dd>
              </div>
            </div>
          ))}
        </dl>

        {/* Tabs */}
        <Tabs defaultValue="basic" className="mt-10">
          <TabsList
            variant="line"
            className="no-scrollbar h-auto w-full justify-start gap-1 overflow-x-auto rounded-xl border border-border/70 bg-muted px-3 py-2 snap-x"
          >
            {GROUP_KEYS.map((group) => (
              <TabsTrigger
                key={group}
                value={group}
                // shrink-0: tabs never compress below their content, so the
                // labels can't overflow the box border at any viewport
                // (min-w-fit relies on fit-content support). data-[state=active]
                // is Radix's real active attribute — the shadcn data-active:*
                // base classes never match the DOM, which is why the selected
                // tab used to look identical to the others. We restyle it as a
                // raised white chip on the muted list.
                className="h-auto shrink-0 snap-start flex-col gap-0.5 rounded-lg px-5 py-2.5 group-data-[variant=default]/tabs-list:data-[state=active]:border-border/80 group-data-[variant=default]/tabs-list:data-[state=active]:bg-card group-data-[variant=default]/tabs-list:data-[state=active]:text-foreground group-data-[variant=default]/tabs-list:data-[state=active]:shadow-sm dark:group-data-[variant=default]/tabs-list:data-[state=active]:border-border/80 dark:group-data-[variant=default]/tabs-list:data-[state=active]:bg-card dark:group-data-[variant=default]/tabs-list:data-[state=active]:text-foreground"
              >
                <span className="text-sm font-semibold">
                  {dict.ita.groups[group].label}
                </span>
                <span className="text-[10px] font-normal tracking-wide text-muted-foreground">
                  {dict.ita.groups[group].range}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>

          {GROUP_KEYS.map((group) => (
            <TabsContent key={group} value={group} className="mt-6">
              <p className="mb-5 text-sm text-muted-foreground">
                {dict.ita.groups[group].desc}
              </p>
              <div className="grid gap-4 md:grid-cols-2">
                {byGroup(group).map((indicator) => (
                  <IndicatorCard
                    key={indicator.code}
                    indicator={indicator}
                    lang={lang}
                    statusLabel={statusLabel[indicator.status]}
                  />
                ))}
              </div>
            </TabsContent>
          ))}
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
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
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
      <div className="mt-4 flex items-center gap-3">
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
              STATUS_STYLES[indicator.status].bar,
            )}
            style={{ width: `${indicator.score}%` }}
          />
        </div>
        <span className="text-xs font-semibold tabular-nums text-muted-foreground">
          {indicator.score}
        </span>
      </div>
    </div>
  );
}
