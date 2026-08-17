import Link from "next/link";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";

import { siteUrl } from "@/lib/nav-url";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";

/**
 * `ita_navigation` — the year switcher on `/ita/evaluation/[year]`. Built
 * from the fiscal years present in `ita_year`: prev/next arrow buttons plus
 * a tab strip of every year (newest first), so assessors can jump straight
 * to the disclosure set of any year.
 */
export function ItaEvaluationNav({
  dict,
  lang,
  years,
  currentYear,
}: {
  dict: Dictionary;
  lang: Locale;
  years: number[];
  currentYear: number;
}) {
  const t = dict.itaEvaluation;
  const index = years.indexOf(currentYear);
  const prev = index > 0 ? years[index - 1] : null;
  const next = index >= 0 && index < years.length - 1 ? years[index + 1] : null;

  return (
    <nav
      aria-label={t.navLabel}
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-center gap-2">
        <CalendarDays className="size-4 text-gold" aria-hidden />
        <span className="text-sm font-semibold text-foreground">
          {t.fiscalYear}
        </span>
        {/* Prev / next year */}
        <div className="flex items-center gap-1">
          {prev !== null ? (
            <Link
              href={siteUrl(`/ita/evaluation/${prev}`, lang)}
              aria-label={`${t.previous} ${prev}`}
              title={`${t.previous} ${prev}`}
              className="flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </Link>
          ) : (
            <span className="flex size-8 items-center justify-center rounded-lg border border-border/50 text-muted-foreground/40">
              <ChevronLeft className="size-4" aria-hidden />
            </span>
          )}
          {next !== null ? (
            <Link
              href={siteUrl(`/ita/evaluation/${next}`, lang)}
              aria-label={`${t.next} ${next}`}
              title={`${t.next} ${next}`}
              className="flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ChevronRight className="size-4" aria-hidden />
            </Link>
          ) : (
            <span className="flex size-8 items-center justify-center rounded-lg border border-border/50 text-muted-foreground/40">
              <ChevronRight className="size-4" aria-hidden />
            </span>
          )}
        </div>
      </div>

      {/* Year tab strip */}
      <div className="flex flex-wrap items-center gap-1.5">
        {years.map((year) => (
          <Link
            key={year}
            href={siteUrl(`/ita/evaluation/${year}`, lang)}
            aria-current={year === currentYear ? "page" : undefined}
            className={cn(
              "rounded-lg px-3 py-1.5 font-mono text-sm font-semibold transition-colors",
              year === currentYear
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {year}
          </Link>
        ))}
      </div>
    </nav>
  );
}
