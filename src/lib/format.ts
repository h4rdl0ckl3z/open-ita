import type { Locale } from "@/i18n/config";

/**
 * Format an ISO date (YYYY-MM-DD) for display.
 * Uses the Buddhist Era calendar automatically for the Thai locale.
 */
export function formatDate(isoDate: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "th" ? "th-TH" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${isoDate}T00:00:00`));
}
