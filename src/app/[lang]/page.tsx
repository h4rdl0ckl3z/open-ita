import type { Metadata } from "next";

import { DemoBanner } from "@/components/DemoBanner";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HomeCta } from "@/components/HomeCta";
import { HomeDocuments } from "@/components/HomeDocuments";
import { HomeHero } from "@/components/HomeHero";
import { HomeItaDashboard } from "@/components/HomeItaDashboard";
import { HomeNews } from "@/components/HomeNews";
import { HomeProcess } from "@/components/HomeProcess";
import { HomeQuickAccess } from "@/components/HomeQuickAccess";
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
        <HomeHero dict={dict} stats={stats} lang={lang} />
        <HomeQuickAccess dict={dict} lang={lang} counts={categoryCounts} />
        <HomeItaDashboard dict={dict} lang={lang} indicators={indicators} />
        <HomeDocuments dict={dict} lang={lang} documents={recentDocuments} />
        <HomeNews dict={dict} lang={lang} news={news} />
        <HomeProcess dict={dict} />
        <HomeCta dict={dict} lang={lang} />
      </main>
      <Footer dict={dict} lang={lang} />
    </>
  );
}
