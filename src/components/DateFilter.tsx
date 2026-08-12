import Link from "next/link";
import { CalendarRange, ChevronDown, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";
import { cn } from "@/lib/utils";

/**
 * URL-driven day/month/year filter for list pages (/news, /e-gp, /ita).
 *
 * Renders a plain GET form (no client JS — filter states stay shareable):
 *   ?year=2026&month=6&day=15
 *
 * Options cascade from the data: years → months within the selected year →
 * days within the selected year+month, so every option actually has results.
 * Years are displayed in the Buddhist Era for the Thai locale (matching the
 * rest of the site) while the URL keeps the ISO year. Extra params passed via
 * `preserve` (e.g. ?category= or ?q=) are carried through as hidden inputs.
 */
export function DateFilter({
  dict,
  lang,
  baseHref,
  dates,
  year,
  month,
  day,
  preserve = {},
  collapsible = false,
  className,
}: {
  dict: Dictionary;
  lang: Locale;
  /** Form action — the list page URL, e.g. `/th/news`. */
  baseHref: string;
  /** ISO dates (YYYY-MM-DD) of the dataset the filter operates on. */
  dates: string[];
  /** Active ISO year, e.g. "2026" (undefined = all years). */
  year?: string;
  /** Active month 1–12 (undefined = all months). */
  month?: string;
  /** Active day 1–31 (undefined = all days). */
  day?: string;
  /** Existing query params to keep when the form submits (e.g. category). */
  preserve?: Record<string, string>;
  /**
   * Renders the filter inside a native <details> disclosure (collapsible) —
   * a slim header bar instead of a full-width card, so it can sit below a
   * category-chip row without competing with it. Auto-opens when a date
   * filter is active so the active choice (and its clear action) is visible.
   */
  collapsible?: boolean;
  className?: string;
}) {
  const t = dict.dateFilter;
  const isoYears = [...new Set(dates.map((d) => d.slice(0, 4)))].sort().reverse();
  const years = isoYears.map(Number);

  // Cascade: months only within the selected year, days within year+month.
  const yearDates = year
    ? dates.filter((d) => d.slice(0, 4) === year)
    : dates;
  const monthDates =
    year && month
      ? yearDates.filter((d) => d.slice(5, 7) === String(month).padStart(2, "0"))
      : yearDates;
  const months = [...new Set(yearDates.map((d) => d.slice(5, 7)))]
    .map(Number)
    .sort((a, b) => a - b);
  const days = [...new Set(monthDates.map((d) => d.slice(8, 10)))]
    .map(Number)
    .sort((a, b) => a - b);

  const monthName = new Intl.DateTimeFormat(
    lang === "th" ? "th-TH" : "en-US",
    { month: "long" },
  );
  // Thai displays the Buddhist Era (CE + 543); the URL keeps the ISO year.
  const displayYear = (isoYear: number) =>
    lang === "th" ? String(isoYear + 543) : String(isoYear);

  const hasFilter = Boolean(year || month || day);

  // “Clear” link: base URL + the preserved params only (drops date filters).
  const clearParams = new URLSearchParams(preserve);
  const clearHref =
    clearParams.size > 0 ? `${baseHref}?${clearParams.toString()}` : baseHref;

  const selectClass =
    "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:border-input dark:bg-input/30";

  const form = (
    <form
      action={baseHref}
      method="get"
      className="mt-3 flex flex-wrap items-end gap-3"
    >
      {Object.entries(preserve).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}

      <label htmlFor="date-filter-year" className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-muted-foreground">
          {t.year}
        </span>
        <select
          id="date-filter-year"
          name="year"
          defaultValue={year ?? ""}
          className={cn(selectClass, "sm:w-28")}
        >
          <option value="">{t.allYears}</option>
          {years.map((isoYear) => (
            <option key={isoYear} value={isoYear}>
              {displayYear(isoYear)}
            </option>
          ))}
        </select>
      </label>

      <label htmlFor="date-filter-month" className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-muted-foreground">
          {t.month}
        </span>
        <select
          id="date-filter-month"
          name="month"
          defaultValue={month ?? ""}
          className={cn(selectClass, "sm:w-40")}
        >
          <option value="">{t.allMonths}</option>
          {months.map((m) => (
            <option key={m} value={m}>
              {monthName.format(new Date(2000, m - 1, 1))}
            </option>
          ))}
        </select>
      </label>

      <label htmlFor="date-filter-day" className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-muted-foreground">
          {t.day}
        </span>
        <select
          id="date-filter-day"
          name="day"
          defaultValue={day ?? ""}
          className={cn(selectClass, "sm:w-24")}
        >
          <option value="">{t.allDays}</option>
          {days.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>

      <Button type="submit" size="sm" className="min-h-10 gap-1.5 px-4">
        <CalendarRange className="size-3.5" aria-hidden />
        {t.apply}
      </Button>
    </form>
  );

  if (collapsible) {
    return (
      <details
        open={hasFilter}
        className={cn(
          "group rounded-xl border border-border bg-card/70 shadow-sm",
          className,
        )}
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 select-none [&::-webkit-details-marker]:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <CalendarRange className="size-4 text-primary" aria-hidden />
            {t.label}
          </p>
          <span className="flex items-center gap-2">
            {hasFilter && (
              <Link
                href={clearHref}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <X className="size-3.5" aria-hidden />
                {t.clear}
              </Link>
            )}
            <ChevronDown
              className="size-4 text-muted-foreground transition-transform duration-300 group-open:rotate-180"
              aria-hidden
            />
          </span>
        </summary>
        <div className="border-t border-border px-4 pb-4">{form}</div>
      </details>
    );
  }

  return (
    <div
      role="group"
      aria-label={t.label}
      className={cn(
        "rounded-xl border border-border bg-card/70 px-4 py-3.5 shadow-sm",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <CalendarRange className="size-4 text-primary" aria-hidden />
          {t.label}
        </p>
        {hasFilter && (
          <Link
            href={clearHref}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <X className="size-3.5" aria-hidden />
            {t.clear}
          </Link>
        )}
      </div>

      {form}
    </div>
  );
}
