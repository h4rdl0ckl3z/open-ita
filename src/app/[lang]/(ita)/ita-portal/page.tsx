import type { Metadata } from "next";

import { ItaDashboard } from "@/components/ita/ItaDashboard";
import { ItaDocuments } from "@/components/ita/ItaDocuments";
import { ItaHero } from "@/components/ita/ItaHero";
import { ItaProcess } from "@/components/ita/ItaProcess";
import { ItaQuickAccess } from "@/components/ita/ItaQuickAccess";
import { getDictionary, getLocale } from "@/i18n/request";
import { buildMetadata } from "@/lib/seo";
import {
  getCategoryCounts,
  getIndicators,
  getItaComponentProgress,
  getOrgStats,
  getRecentDocuments,
} from "@/lib/data-service";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "/ita-portal",
    title: dict.itaPortal.title,
    description: dict.itaPortal.subtitle,
  });
}

/**
 * ITA transparency portal — the ITA sections that previously lived on the
 * homepage, gathered into a dedicated portal (reachable from the ITA dropdown
 * in the header): assessment score hero, document-category quick access, the
 * 41-indicator dashboard, latest documents and the disclosure process.
 */
export default async function ItaPortalPage() {
  const [
    dict,
    lang,
    indicators,
    stats,
    categoryCounts,
    recentDocuments,
    componentProgress,
  ] = await Promise.all([
    getDictionary(),
    getLocale(),
    getIndicators(),
    getOrgStats(),
    getCategoryCounts(),
    getRecentDocuments(5),
    getItaComponentProgress(),
  ]);

  return (
    <>
      <ItaHero dict={dict} stats={stats} lang={lang} />
      <ItaQuickAccess dict={dict} lang={lang} counts={categoryCounts} />
      <ItaDashboard
        dict={dict}
        lang={lang}
        indicators={indicators}
        componentProgress={componentProgress}
      />
      <ItaDocuments dict={dict} lang={lang} documents={recentDocuments} />
      <ItaProcess dict={dict} />
    </>
  );
}
