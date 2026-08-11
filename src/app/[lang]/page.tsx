import type { Metadata } from "next";

import { DemoBanner } from "@/components/DemoBanner";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ItaCta } from "@/components/home-ita/ItaCta";
import { ItaDashboard } from "@/components/home-ita/ItaDashboard";
import { ItaDocuments } from "@/components/home-ita/ItaDocuments";
import { ItaHero } from "@/components/home-ita/ItaHero";
import { ItaNews } from "@/components/home-ita/ItaNews";
import { ItaProcess } from "@/components/home-ita/ItaProcess";
import { ItaQuickAccess } from "@/components/home-ita/ItaQuickAccess";
import { getDictionary, getLocale } from "@/i18n/request";
import { buildMetadata } from "@/lib/seo";
import {
  getCategoryCounts,
  getIndicators,
  getNews,
  getOrgStats,
  getRecentDocuments,
} from "@/lib/data-service";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "",
    title: dict.meta.title,
    description: dict.meta.description,
  });
}

export default async function Page() {
  const [dict, lang, recentDocuments, news, indicators, stats, categoryCounts] =
    await Promise.all([
      getDictionary(),
      getLocale(),
      getRecentDocuments(5),
      getNews(),
      getIndicators(),
      getOrgStats(),
      getCategoryCounts(),
    ]);

  return (
    <>
      <DemoBanner dict={dict} />
      <Header dict={dict} lang={lang} />
      <main id="main" className="flex-1">
        <ItaHero dict={dict} stats={stats} lang={lang} />
        <ItaQuickAccess dict={dict} lang={lang} counts={categoryCounts} />
        <ItaDashboard dict={dict} lang={lang} indicators={indicators} />
        <ItaDocuments dict={dict} lang={lang} documents={recentDocuments} />
        <ItaNews dict={dict} lang={lang} news={news} />
        <ItaProcess dict={dict} />
        <ItaCta dict={dict} lang={lang} />
      </main>
      <Footer dict={dict} lang={lang} />
    </>
  );
}
