import { ItaSidebar } from "@/components/ita/ItaSidebar";
import { getDictionary, getLocale } from "@/i18n/request";
import { getIndicators } from "@/lib/data-service";

/**
 * `/ita` zone layout — wraps the ITA documents hub and every indicator detail
 * page in the `ItaSidebar` layout (plan: docs/en/ita-indicators-plan.md §4,
 * §6): a sticky O1–O41 navigation sidebar on desktop, a floating-button +
 * sheet drawer on mobile, beside the routed page content. The main site
 * header above stays untouched; this sidebar only exists inside the /ita
 * zone.
 */
export default async function ItaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [dict, lang, indicators] = await Promise.all([
    getDictionary(),
    getLocale(),
    getIndicators(),
  ]);

  return (
    <ItaSidebar dict={dict} lang={lang} indicators={indicators}>
      {children}
    </ItaSidebar>
  );
}
