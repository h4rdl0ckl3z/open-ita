import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import type { ItaScoreTrendPoint } from "@/lib/data-service";
import { ITA_PASS_THRESHOLD, ITA_TARGET_SCORE } from "@/lib/ita-constants";
import { cn } from "@/lib/utils";

/**
 * Yearly ITA score trend chart for the admin dashboard. Pure CSS bars — no
 * chart library — with the score labeled above each bar and a year axis
 * below. Bars are scaled within a 70–100 window so year-over-year movement
 * (74.0 → 86.4 in the seeded dataset) stays visible instead of flattening
 * against a full 0–100 axis; the bar fill always reflects the true score.
 *
 * The plot area shows the assessment status: the top band (score ≥ 85,
 * the ITA passing threshold) is tinted green, the band below it is tinted
 * red, a dashed line marks the 85 threshold and a dashed gold line marks
 * the 100-point target. Each bar shows its delta vs the previous year, and
 * a legend + caption summarize the status zones, average and target.
 */
export function ItaScoreTrendChart({
  data,
  dict,
  lang,
}: {
  data: ItaScoreTrendPoint[];
  dict: Dictionary;
  lang: Locale;
}) {
  const t = dict.admin.dashboard;
  if (data.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">{t.trendEmpty}</p>
    );
  }
  if (data.length < 2) {
    return (
      <p className="text-sm text-muted-foreground">
        {t.trendNeedMore.replace("{count}", String(data.length))}
      </p>
    );
  }

  const nf = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  });
  const fmt = (n: number) => nf.format(n);

  // Scale within [70, 100] for visible movement; clamp outliers.
  const FLOOR = 70;
  const CEIL = 100;
  const span = CEIL - FLOOR;
  const heightPct = (score: number) =>
    Math.max(4, Math.min(100, ((score - FLOOR) / span) * 100));

  const avg = data.reduce((sum, point) => sum + point.score, 0) / data.length;
  const maxScore = Math.max(...data.map((point) => point.score));
  const passPct = heightPct(ITA_PASS_THRESHOLD);
  const passZoneLabel = t.trendPassZone.replace(
    "{threshold}",
    String(ITA_PASS_THRESHOLD),
  );
  const belowZoneLabel = t.trendBelowZone.replace(
    "{threshold}",
    String(ITA_PASS_THRESHOLD),
  );

  return (
    <div>
      {/* Plot area: bars anchored to the bottom, zones behind */}
      <div className="relative h-44">
        <div className="absolute inset-0 rounded-lg" aria-hidden>
          <div
            className="absolute inset-x-0 top-0 bg-emerald-500/[0.07]"
            style={{ height: `${100 - passPct}%` }}
          />
          <div
            className="absolute inset-x-0 bottom-0 bg-rose-500/[0.04]"
            style={{ height: `${passPct}%` }}
          />
          <div
            className="absolute inset-x-0 border-t border-dashed border-emerald-600/40"
            style={{ bottom: `${passPct}%` }}
          />
          <div className="absolute inset-x-0 top-0 rounded-t-lg border-t-2 border-dashed border-amber-500/70" />
        </div>
        <div className="relative flex h-full items-end gap-3 sm:gap-6">
          {data.map((point) => {
            const isBest = point.score === maxScore;
            return (
              <div
                key={point.year}
                className="group flex h-full min-w-0 flex-1 items-end justify-center"
              >
                <div className="flex h-full w-full max-w-16 flex-col items-center justify-end">
                  <span
                    className={cn(
                      "mb-1 text-sm font-bold tabular-nums",
                      isBest ? "text-primary" : "text-foreground/80",
                    )}
                  >
                    {fmt(point.score)}
                  </span>
                  <span
                    className={cn(
                      "w-full rounded-t-lg transition-colors",
                      isBest
                        ? "bg-primary"
                        : "bg-primary/60 group-hover:bg-primary/80",
                    )}
                    style={{ height: `${heightPct(point.score)}%` }}
                    title={`${point.year}: ${point.score}/100`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Axis: years + deltas */}
      <div className="mt-2 flex gap-3 sm:gap-6">
        {data.map((point, index) => {
          const prev = index > 0 ? data[index - 1]!.score : null;
          const delta = prev === null ? null : point.score - prev;
          return (
            <div
              key={point.year}
              className="flex min-w-0 flex-1 flex-col items-center"
            >
              <span className="text-xs font-medium tabular-nums text-muted-foreground">
                {point.year}
              </span>
              {delta !== null && delta !== 0 && (
                <span
                  className={cn(
                    "mt-0.5 text-[11px] font-semibold tabular-nums",
                    delta > 0
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400",
                  )}
                >
                  {delta > 0 ? "+" : ""}
                  {fmt(delta)}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-emerald-500/70" aria-hidden />
          {passZoneLabel}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-rose-500/50" aria-hidden />
          {belowZoneLabel}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-0 w-4 border-t-2 border-dashed border-amber-500/80"
            aria-hidden
          />
          {t.trendTarget} {fmt(ITA_TARGET_SCORE)}
        </span>
      </div>

      {/* Caption */}
      <p className="mt-2 text-xs text-muted-foreground">
        {t.trendNote
          .replace("{avg}", fmt(avg))
          .replace("{target}", fmt(ITA_TARGET_SCORE))}
      </p>
    </div>
  );
}
