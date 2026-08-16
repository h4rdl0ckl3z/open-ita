import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { AlertTriangle, History } from "lucide-react";

import { ItaScoreHistoryToolbar, type ItaScoreMatrixRow } from "@/components/ita/ItaScoreHistoryToolbar";
import { ItaScoreInlineCell, type ItaScoreInlineLabels } from "@/components/ita/ItaScoreInlineCell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

/**
 * Admin score history — `/admin/ita-score-history`. Pivots `ita_year` into
 * an indicators × fiscal-year matrix (rows O1–O41 grouped by ITA band,
 * one column per year present in the table), with per-year summary cards
 * and score cells colored by the ITA pass threshold (≥85 green, 70–84
 * amber, <70 red). Each score links to the year editor. Guarded by the
 * admin layout — admin session required.
 */
export default async function ItaScoreHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ needs?: string }>;
}) {
  const [dict, lang, history, params] = await Promise.all([
    getDictionary(),
    getLocale(),
    getItaScoreHistory(),
    searchParams,
  ]);
  const t = dict.admin.itaScoreHistory;
  const groupT = dict.admin.itaYearEditor;
  const nf = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US");
  const needsOnly = params.needs === "1";

  // Indicators with at least one below-threshold score in the shown years
  // (the ones the ITA evaluation would flag — highlighted + filterable).
  const needsRows = history.rows.filter((row) =>
    history.years.some((year) => {
      const score = row.years[year]?.score;
      return typeof score === "number" && score < ITA_PASS_THRESHOLD;
    }),
  );
  const shownRows = needsOnly ? needsRows : history.rows;

  const cellLabels: ItaScoreInlineLabels = {
    editScore: t.editScore,
    saving: t.saving,
    saved: t.saved,
    saveError: t.saveError,
    scorePlaceholder: t.scorePlaceholder,
    openYear: t.openYear,
    statusPublished: groupT.statuses.published,
    statusPreparing: groupT.statuses.preparing,
    statusPending: groupT.statuses.pending,
  };
  const matrixRows: ItaScoreMatrixRow[] = history.rows.map((row) => ({
    itaCode: row.itaCode,
    title: row.title,
    years: row.years,
  }));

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
        <div className="flex shrink-0 items-center gap-2">
          <ItaScoreHistoryToolbar
            rows={matrixRows}
            years={history.years}
            lang={lang}
            labels={{
              exportCsv: t.exportCsv,
              statusLatest: t.statusLatest,
              titleTh: t.titleTh,
              titleEn: t.titleEn,
            }}
          />
          <p className="hidden text-sm text-muted-foreground sm:block">
            {history.rows.length} {t.indicatorsCol} · {history.years.length}{" "}
            {t.yearsLabel}
          </p>
        </div>
      </div>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {t.subtitle}
      </p>

      {/* Indicators below the ITA pass threshold (highlight + filter) */}
      {needsRows.length > 0 && (
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/[0.06] p-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-start gap-3 sm:items-center">
            <AlertTriangle
              className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400 sm:mt-0"
              aria-hidden
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">
                {t.needsTitle}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t.needsDesc
                  .replace("{count}", nf.format(needsRows.length))
                  .replace("{threshold}", String(ITA_PASS_THRESHOLD))}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {needsRows.map((row) => {
                  const worst = Math.min(
                    ...history.years
                      .map((year) => row.years[year]?.score)
                      .filter((s): s is number => typeof s === "number"),
                  );
                  return (
                    <span
                      key={row.itaCode}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-medium text-rose-700 dark:text-rose-300"
                    >
                      <span className="font-mono">{row.itaCode}</span>
                      <span className="tabular-nums">{worst}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="shrink-0 sm:ml-auto">
            {needsOnly ? (
              <Button asChild variant="outline" size="sm">
                <Link href={`/${lang}/admin/ita-score-history`}>
                  {t.showAll}
                </Link>
              </Button>
            ) : (
              <Button asChild variant="outline" size="sm">
                <Link
                  href={`/${lang}/admin/ita-score-history?needs=1`}
                >
                  {t.needsFilter}
                </Link>
              </Button>
            )}
          </div>
        </div>
      )}
      {needsOnly && (
        <p className="mt-3 text-xs text-muted-foreground">
          {t.needsActive.replace("{count}", nf.format(needsRows.length))}
        </p>
      )}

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
      {shownRows.length === 0 || history.years.length === 0 ? (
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
                const groupRows = shownRows.filter(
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
                          const low = typeof score === "number" && score < ITA_PASS_THRESHOLD;
                          return (
                            <td
                              key={year}
                              className={cn(
                                "px-4 py-2.5 text-right",
                                low && "bg-rose-500/[0.06]",
                              )}
                            >
                              {low && (
                                <span className="sr-only">
                                  {t.needsTitle}
                                </span>
                              )}
                              <ItaScoreInlineCell
                                itaCode={row.itaCode}
                                year={year}
                                initialScore={score}
                                initialStatus={cell?.status ?? null}
                                lang={lang}
                                labels={cellLabels}
                              />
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
