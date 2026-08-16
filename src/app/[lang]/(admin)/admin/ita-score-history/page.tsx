import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { History } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { getDictionary, getLocale } from "@/i18n/request";
import { getItaScoreHistory } from "@/lib/data-service";
import { ITA_PASS_THRESHOLD } from "@/lib/ita-constants";
import { getLocalizedText } from "@/lib/i18n-utils";
import { buildMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import type { ItaGroup } from "@/types/ita";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin/ita-score-history",
    title: dict.admin.itaScoreHistory.title,
    description: dict.admin.itaScoreHistory.subtitle,
  });
}

/** ITA band order for the table sections (O1–O9 / O10–O17 / O18–O26 / O27–O41). */
const GROUP_ORDER: ItaGroup[] = ["basic", "procurement", "hr", "integrity"];

function scoreTone(score: number | null) {
  if (score === null) {
    return { text: "text-muted-foreground", dot: "bg-muted" };
  }
  if (score >= ITA_PASS_THRESHOLD) {
    return {
      text: "text-emerald-600 dark:text-emerald-400",
      dot: "bg-emerald-500",
    };
  }
  if (score >= 70) {
    return {
      text: "text-amber-600 dark:text-amber-400",
      dot: "bg-amber-500",
    };
  }
  return { text: "text-rose-600 dark:text-rose-400", dot: "bg-rose-500" };
}

function statusDot(status: string | null | undefined): string | null {
  if (status === "published") return "bg-emerald-500";
  if (status === "preparing") return "bg-amber-500";
  if (status === "pending") return "bg-muted";
  return null;
}

/**
 * Admin score history — `/admin/ita-score-history`. Pivots `ita_year` into
 * an indicators × fiscal-year matrix (rows O1–O41 grouped by ITA band,
 * one column per year present in the table), with per-year summary cards
 * and score cells colored by the ITA pass threshold (≥85 green, 70–84
 * amber, <70 red). Each score links to the year editor. Guarded by the
 * admin layout — admin session required.
 */
export default async function ItaScoreHistoryPage() {
  const [dict, lang, history] = await Promise.all([
    getDictionary(),
    getLocale(),
    getItaScoreHistory(),
  ]);
  const t = dict.admin.itaScoreHistory;
  const groupT = dict.admin.itaYearEditor;
  const nf = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US");

  const yearStats = history.years.map((year) => {
    const cells = history.rows.map((row) => row.years[year]);
    const scores = cells
      .map((cell) => cell?.score)
      .filter((score): score is number => typeof score === "number");
    const avg =
      scores.length > 0
        ? scores.reduce((sum, score) => sum + score, 0) / scores.length
        : null;
    const published = cells.filter((cell) => cell?.status === "published")
      .length;
    return { year, avg, count: scores.length, published };
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {t.title}
      </p>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {t.title}
        </h1>
        <p className="shrink-0 text-sm text-muted-foreground">
          {history.rows.length} {t.indicatorsCol} · {history.years.length}{" "}
          {t.yearsLabel}
        </p>
      </div>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {t.subtitle}
      </p>

      {/* Per-year summary */}
      {yearStats.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {yearStats.map((stat) => (
            <div
              key={stat.year}
              className="rounded-2xl border border-border bg-card p-5 shadow-sm"
            >
              <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
                {groupT.yearBadge} {stat.year}
              </p>
              <p className="mt-2 font-heading text-3xl font-bold tabular-nums text-foreground">
                {stat.avg === null
                  ? "—"
                  : `${nf.format(Math.round(stat.avg))}/100`}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t.avgLabel} · {nf.format(stat.published)} {t.publishedLabel}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Indicator × year matrix */}
      {history.rows.length === 0 || history.years.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <History className="mx-auto size-8 text-muted-foreground/60" aria-hidden />
          <p className="mt-3 text-sm text-muted-foreground">{t.listEmpty}</p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-xs tracking-wide text-muted-foreground uppercase">
                <th scope="col" className="px-5 py-3 font-semibold">
                  {t.indicatorCol}
                </th>
                {history.years.map((year) => (
                  <th
                    key={year}
                    scope="col"
                    className="px-4 py-3 text-right font-semibold tabular-nums"
                  >
                    {groupT.yearBadge} {year}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {GROUP_ORDER.map((group) => {
                const groupRows = history.rows.filter(
                  (row) => row.group === group,
                );
                if (groupRows.length === 0) return null;
                const groupScores = groupRows.flatMap((row) =>
                  history.years
                    .map((year) => row.years[year]?.score)
                    .filter((score): score is number => typeof score === "number"),
                );
                const groupAvg =
                  groupScores.length > 0
                    ? groupScores.reduce((sum, score) => sum + score, 0) /
                      groupScores.length
                    : null;
                return (
                  <Fragment key={group}>
                    <tr className="border-b border-border bg-muted/20">
                      <td
                        colSpan={history.years.length + 1}
                        className="px-5 py-2.5 text-xs font-bold text-foreground/70"
                      >
                        {groupT.groups[group]}
                        {groupAvg !== null && (
                          <span className="ml-3 font-medium text-muted-foreground">
                            {t.groupAvg}:{" "}
                            <span className="tabular-nums">
                              {nf.format(Math.round(groupAvg))}
                            </span>
                          </span>
                        )}
                      </td>
                    </tr>
                    {groupRows.map((row) => (
                      <tr
                        key={row.itaCode}
                        className="border-b border-border last:border-0 hover:bg-muted/40"
                      >
                        <td className="px-5 py-2.5">
                          <div className="flex items-center gap-3">
                            <Badge
                              variant="outline"
                              className="shrink-0 rounded-md font-mono text-[11px]"
                            >
                              {row.itaCode}
                            </Badge>
                            <span className="truncate font-medium text-foreground">
                              {getLocalizedText(row.title, lang)}
                            </span>
                          </div>
                        </td>
                        {history.years.map((year) => {
                          const cell = row.years[year];
                          const score = cell?.score ?? null;
                          const tone = scoreTone(score);
                          const dot = statusDot(cell?.status);
                          return (
                            <td
                              key={year}
                              className="px-4 py-2.5 text-right"
                            >
                              {score === null ? (
                                <span className="text-xs text-muted-foreground/60">
                                  —
                                </span>
                              ) : (
                                <Link
                                  href={`/${lang}/admin/ita-years/${row.itaCode}/${year}`}
                                  title={t.viewYear}
                                  className={cn(
                                    "inline-flex items-center justify-end gap-1.5 font-bold tabular-nums hover:underline",
                                    tone.text,
                                  )}
                                >
                                  {score}
                                  {dot && (
                                    <span
                                      className={cn(
                                        "size-1.5 rounded-full",
                                        dot,
                                      )}
                                      aria-hidden
                                    />
                                  )}
                                </Link>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
