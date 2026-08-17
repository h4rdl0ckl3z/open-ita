import { redirect } from "next/navigation";

import { getLocale } from "@/i18n/request";
import { getItaScoreHistory } from "@/lib/data-service";
import { siteUrl } from "@/lib/nav-url";

/**
 * `/ita/evaluation` — landing for the per-year ITA review. There is nothing
 * to show without a year, so it redirects straight to the newest fiscal
 * year present in `ita_year` (the year switcher on the page covers the rest).
 */
export default async function ItaEvaluationIndexPage() {
  const [lang, history] = await Promise.all([
    getLocale(),
    getItaScoreHistory(),
  ]);
  const latestYear = history.years[0];
  if (!latestYear) {
    // No fiscal years seeded yet — fall back to the ITA documents hub.
    redirect(siteUrl("/ita", lang));
  }
  redirect(siteUrl(`/ita/evaluation/${latestYear}`, lang));
}
