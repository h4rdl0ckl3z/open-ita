import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3, BookOpen, ExternalLink } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { getDictionary, getLocale } from "@/i18n/request";
import { getEServiceUsageStats } from "@/lib/data-service";
import { getLocalizedText } from "@/lib/i18n-utils";
import { buildMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";
import type { EService } from "@/types/open-ita";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin/eservices/statistics",
    title: dict.admin.eserviceStats.title,
    description: dict.admin.eserviceStats.subtitle,
  });
}

/** Display year — Buddhist (พ.ศ.) on the Thai locale, Gregorian on English. */
function displayYear(year: number, lang: Locale): string {
  return lang === "th" ? String(year + 543) : String(year);
}

/** 1-based calendar quarter (1–4) for a calendar month (1–12). */
function quarterOf(month: number): number {
  return Math.ceil(month / 3);
}

const MONTH_KEYS = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
] as const;

const QUARTER_KEYS = ["q1", "q2", "q3", "q4"] as const;

type RowAccumulator = {
  service: EService;
  /** 12 monthly buckets — { clicks, manual }. */
  months: Array<{ clicks: number; manual: number }>;
  total: number;
};

/**
 * Admin e-service usage statistics — `/admin/eservices/statistics`.
 *
 * Monthly / quarterly counters of how often visitors opened the real
 * e-service ("เข้าสู่ระบบ") and its manual, recorded by
 * `POST /api/eservices/[slug]/track` into `e_service_stats` — **kept
 * separate from website visit statistics** per the ITA/OIT §3.4 caution
 * ("ห้ามนำสถิติการเข้าชมเว็บหรือสถิติการรับส่งหนังสือมาใช้แทน"). One row
 * per service with 12 monthly (or 4 quarterly) columns plus a total,
 * summary cards for the selected year, and a year switcher. Guarded by the
 * admin layout — admin session required.
 */
export default async function EServiceStatsPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string; view?: string }>;
}) {
  const [dict, lang, params] = await Promise.all([
    getDictionary(),
    getLocale(),
    searchParams,
  ]);
  const t = dict.admin.eserviceStats;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const currentQuarter = quarterOf(currentMonth);

  const { services, rows, years } = await getEServiceUsageStats();

  const year =
    years.find((y) => String(y) === params.year) ?? currentYear;
  const view = params.view === "quarter" ? "quarter" : "month";

  const base = `/${lang}/admin/eservices/statistics`;
  const nf = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US");

  // Index rows by serviceId × month for O(1) lookups.
  const monthIndex = new Map<string, { clicks: number; manual: number }>();
  for (const row of rows) {
    if (row.year !== year) continue;
    monthIndex.set(`${row.serviceId}:${row.month}`, {
      clicks: row.clickCount,
      manual: row.manualCount,
    });
  }

  // One row per service — all services listed (inactive included, so the
  // report still shows their history), sorted by total access clicks.
  const accs: RowAccumulator[] = services.map((service) => {
    const months = Array.from({ length: 12 }, (_, i) => {
      const month = i + 1;
      return monthIndex.get(`${service.id}:${month}`) ?? {
        clicks: 0,
        manual: 0,
      };
    });
    return {
      service,
      months,
      total: months.reduce((sum, m) => sum + m.clicks, 0),
    };
  });
  accs.sort(
    (a, b) =>
      b.total - a.total ||
      (a.service.sortOrder ?? 0) - (b.service.sortOrder ?? 0) ||
      a.service.id.localeCompare(b.service.id),
  );

  const cellFor = (acc: RowAccumulator, month: number) =>
    acc.months[month - 1]!;

  // Summary for the selected year.
  const yearClicks = accs.reduce((sum, acc) => sum + acc.total, 0);
  const yearManual = accs.reduce(
    (sum, acc) => sum + acc.months.reduce((s, m) => s + m.manual, 0),
    0,
  );
  const monthClicks = accs.reduce(
    (sum, acc) => sum + cellFor(acc, currentMonth).clicks,
    0,
  );
  const monthManual = accs.reduce(
    (sum, acc) => sum + cellFor(acc, currentMonth).manual,
    0,
  );
  const quarterClicks = accs.reduce((sum, acc) => {
    let q = 0;
    for (let m = 1; m <= 12; m += 1) {
      if (quarterOf(m) === currentQuarter) q += cellFor(acc, m).clicks;
    }
    return sum + q;
  }, 0);
  const quarterManual = accs.reduce((sum, acc) => {
    let q = 0;
    for (let m = 1; m <= 12; m += 1) {
      if (quarterOf(m) === currentQuarter) q += cellFor(acc, m).manual;
    }
    return sum + q;
  }, 0);
  const activeServices = services.filter((s) => s.isActive).length;

  const summaries = [
    {
      label: t.thisMonth,
      value: monthClicks,
      manual: monthManual,
      isCurrent: year === currentYear,
    },
    {
      label: t.thisQuarter,
      value: quarterClicks,
      manual: quarterManual,
      isCurrent: year === currentYear,
    },
    {
      label: t.yearTotal,
      value: yearClicks,
      manual: yearManual,
      isCurrent: true,
    },
    { label: t.activeServices, value: activeServices, manual: null, isCurrent: true },
  ];

  const columns =
    view === "quarter"
      ? QUARTER_KEYS.map((key, i) => ({
          key,
          label: t.quarters[key],
          value: (acc: RowAccumulator) => {
            const q = i + 1;
            let clicks = 0;
            let manual = 0;
            for (let m = 1; m <= 12; m += 1) {
              if (quarterOf(m) === q) {
                const cell = cellFor(acc, m);
                clicks += cell.clicks;
                manual += cell.manual;
              }
            }
            return { clicks, manual };
          },
        }))
      : MONTH_KEYS.map((key, i) => ({
          key,
          label: t.months[key],
          value: (acc: RowAccumulator) => cellFor(acc, i + 1),
        }));

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {t.title}
      </p>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {t.title}
        </h1>
        <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1 text-xs font-medium text-muted-foreground">
          <Link
            href={`${base}?year=${year}&view=month`}
            className={cn(
              "rounded-full px-3 py-1 transition-colors",
              view === "month"
                ? "bg-primary text-primary-foreground"
                : "hover:text-foreground",
            )}
          >
            {t.monthView}
          </Link>
          <Link
            href={`${base}?year=${year}&view=quarter`}
            className={cn(
              "rounded-full px-3 py-1 transition-colors",
              view === "quarter"
                ? "bg-primary text-primary-foreground"
                : "hover:text-foreground",
            )}
          >
            {t.quarterView}
          </Link>
        </div>
      </div>
      <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted-foreground">
        {t.subtitle}
      </p>

      {/* Year switcher */}
      {years.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {t.yearLabel}
          </span>
          {years.map((y) => (
            <Link
              key={y}
              href={`${base}?year=${y}&view=${view}`}
              aria-current={y === year ? "page" : undefined}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium tabular-nums transition-colors",
                y === year
                  ? "border-gold/50 bg-gold/10 text-gold-foreground dark:text-gold"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {displayYear(y, lang)}
            </Link>
          ))}
        </div>
      )}

      {/* Summary cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaries.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-border bg-card p-5 shadow-sm"
          >
            <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
              {s.label}
            </p>
            <p className="mt-2 font-heading text-3xl font-bold tabular-nums text-foreground">
              {nf.format(s.value)}
            </p>
            {s.manual !== null && (
              <p className="mt-1 text-xs text-muted-foreground">
                {t.accessLabel} {nf.format(s.value)} · {t.manualLabel}{" "}
                {nf.format(s.manual)}
                {!s.isCurrent && (
                  <span className="text-muted-foreground/60"> · {displayYear(year, lang)}</span>
                )}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Matrix */}
      {services.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <BarChart3 className="mx-auto size-8 text-muted-foreground" aria-hidden />
          <p className="mt-3 text-sm text-muted-foreground">{t.empty}</p>
        </div>
      ) : (
        <>
          <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-left">
                    <th className="sticky left-0 z-10 bg-muted/40 px-4 py-3 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                      {t.serviceCol}
                    </th>
                    {columns.map((col) => (
                      <th
                        key={col.key}
                        className="px-2 py-3 text-center text-xs font-bold tracking-wide text-muted-foreground uppercase"
                      >
                        {col.label}
                      </th>
                    ))}
                    <th className="px-3 py-3 text-center text-xs font-bold tracking-wide text-muted-foreground uppercase">
                      {t.totalCol}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {accs.map((acc) => {
                    const total = acc.total;
                    const manualTotal = acc.months.reduce(
                      (s, m) => s + m.manual,
                      0,
                    );
                    return (
                      <tr
                        key={acc.service.id}
                        className="border-b border-border/60 last:border-b-0 hover:bg-muted/30"
                      >
                        <td className="sticky left-0 z-10 bg-card px-4 py-2.5">
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={cn(
                                "truncate font-medium",
                                acc.service.isActive
                                  ? "text-foreground"
                                  : "text-muted-foreground",
                              )}
                            >
                              {getLocalizedText(acc.service.title, lang)}
                            </span>
                            {acc.service.code && (
                              <Badge
                                variant="outline"
                                className="hidden shrink-0 rounded-md font-mono text-[10px] sm:inline-flex"
                              >
                                {acc.service.code}
                              </Badge>
                            )}
                            {!acc.service.isActive && (
                              <Badge
                                variant="outline"
                                className="shrink-0 rounded-full text-[10px] text-muted-foreground"
                              >
                                {t.inactiveLabel ?? "—"}
                              </Badge>
                            )}
                          </div>
                        </td>
                        {columns.map((col) => {
                          const cell = col.value(acc);
                          const has = cell.clicks > 0 || cell.manual > 0;
                          return (
                            <td
                              key={col.key}
                              className={cn(
                                "px-2 py-2.5 text-center tabular-nums",
                                has
                                  ? "bg-primary/[0.04] font-semibold text-foreground"
                                  : "text-muted-foreground/50",
                              )}
                            >
                              {cell.clicks > 0 ? (
                                <span
                                  title={
                                    cell.manual > 0
                                      ? `${t.accessLabel} ${cell.clicks} · ${t.manualLabel} ${cell.manual}`
                                      : undefined
                                  }
                                >
                                  {nf.format(cell.clicks)}
                                  {cell.manual > 0 && (
                                    <span className="ml-1 inline-flex items-center gap-0.5 text-[10px] font-normal text-muted-foreground">
                                      <BookOpen className="size-2.5" aria-hidden />
                                      {nf.format(cell.manual)}
                                    </span>
                                  )}
                                </span>
                              ) : cell.manual > 0 ? (
                                <span
                                  className="inline-flex items-center gap-0.5 text-muted-foreground"
                                  title={`${t.manualLabel} ${cell.manual}`}
                                >
                                  <BookOpen className="size-3" aria-hidden />
                                  {nf.format(cell.manual)}
                                </span>
                              ) : (
                                <span aria-hidden>{t.noData}</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="px-3 py-2.5 text-center font-bold tabular-nums text-foreground">
                          {nf.format(total)}
                          {manualTotal > 0 && (
                            <span className="ml-1 text-[10px] font-normal text-muted-foreground">
                              +{nf.format(manualTotal)}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ExternalLink className="size-3.5 text-primary" aria-hidden />
              {t.accessLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="size-3.5 text-muted-foreground" aria-hidden />
              {t.manualLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block size-2.5 rounded-sm bg-primary/[0.08]" aria-hidden />
              {t.noData}
            </span>
          </div>
        </>
      )}

      {/* ITA §3.4 callout — why this report exists and what it may not substitute */}
      <div className="mt-6 flex gap-3 rounded-2xl border border-gold/30 bg-gold/[0.06] p-4 text-sm leading-relaxed text-muted-foreground">
        <BarChart3 className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
        <p>{t.note}</p>
      </div>
    </div>
  );
}
