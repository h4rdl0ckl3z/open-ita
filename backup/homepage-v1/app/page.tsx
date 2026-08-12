import type { Metadata } from "next";

import { HomeAnnouncements } from "@/components/HomeAnnouncements";
import { PromoBanner } from "@/components/PromoBanner";
import { EServicesPreview } from "@/components/eservices/EServicesPreview";
import { ItaCta } from "@/components/ita/ItaCta";
import { ItaNews } from "@/components/ita/ItaNews";
import { getDictionary, getLocale } from "@/i18n/request";
import { navUrl } from "@/lib/nav-url";
import { buildMetadata } from "@/lib/seo";
import {
  getEServiceCategoryCounts,
  getJobOpenings,
  getNews,
  getProcurementNotices,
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

/**
 * Homepage following the Gov Web 3.0 Standard Homepage Architecture:
 * 1. Header — brand, language, accessibility, search, primary nav.
 * 2. Hero / First Fold — promotional banners (WCAG play/pause) and
 *    quick-access buttons for top e-Services.
 * 3. Main Content — e-service hubs, public news, procurement announcements
 *    (e-GP) and job openings.
 * 4. Footer — contact, map, social, stats, policies.
 * The ITA transparency sections live on the dedicated /ita-portal page.
 */
export default async function Page() {
  const [dict, lang, news, eserviceCounts, notices, jobs] = await Promise.all([
    getDictionary(),
    getLocale(),
    getNews(),
    getEServiceCategoryCounts(),
    getProcurementNotices(),
    getJobOpenings(),
  ]);

  // Job announcements live in the news section under the localized
  // ประชาสัมพันธ์ (Public notice) category — the homepage jobs panel links there.
  const jobsCategory = news.find((item) => item.jobMeta)?.category[lang];
  const jobsViewAllHref = jobsCategory
    ? `${navUrl("news", lang)}?category=${encodeURIComponent(jobsCategory)}`
    : undefined;

  return (
    <>
      {/* Hero / First Fold — promotional banners + quick-access e-Services */}
        <PromoBanner dict={dict} lang={lang} />
        <EServicesPreview dict={dict} lang={lang} counts={eserviceCounts} />
        {/* Main Content — public news, procurement (e-GP) + job openings,
            then agency contact */}
        <ItaNews dict={dict} lang={lang} news={news} />
        <HomeAnnouncements
          dict={dict}
          lang={lang}
          notices={notices}
          jobs={jobs}
          jobsViewAllHref={jobsViewAllHref}
        />
        <ItaCta dict={dict} lang={lang} />
    </>
  );
}
