import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import type { ItaScoreTrendPoint } from "@/lib/data-service";
import { cn } from "@/lib/utils";

/**
 * Yearly ITA score trend chart for the admin dashboard. Pure CSS bars — no
 * chart library — with the score labeled above each bar and a year axis
 * below. Bars are scaled within a 70–100 window so year-over-year movement
 * (74.0 → 86.4 in the seeded dataset) stays visible instead of flattening
 * against a full 0–100 axis; the bar fill always reflects the true score.
 * Each bar shows its delta vs the previous year, and the caption shows the
 * multi-year average.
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

  return (
    <div>
      <div className="flex h-44 items-end gap-3 sm:gap-6">
        {data.map((point, index) => {
          const prev = index > 0 ? data[index - 1]!.score : null;
          const delta = prev === null ? null : point.score - prev;
          const isBest = point.score === maxScore;
          return (
            <div
              key={point.year}
              className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end"
            >
              <span
                className={cn(
                  "mb-1 text-sm font-bold tabular-nums",
                  isBest
                    ? "text-primary"
                    : "text-foreground/80",
                )}
              >
                {fmt(point.score)}
              </span>
              <span
                className={cn(
                  "w-full max-w-16 rounded-t-lg transition-colors",
                  isBest
                    ? "bg-primary"
                    : "bg-primary/60 group-hover:bg-primary/80",
                )}
                style={{ height: `${heightPct(point.score)}%` }}
                title={`${point.year}: ${point.score}/100`}
              />
              <span className="mt-2 text-xs font-medium tabular-nums text-muted-foreground">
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
      <p className="mt-4 text-xs text-muted-foreground">
        {t.trendNote.replace("{avg}", fmt(avg)).replace("{target}", fmt(CEIL))}
      </p>
    </div>
  );
}
