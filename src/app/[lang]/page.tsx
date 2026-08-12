import type { Metadata } from "next";

import { AnnouncementPopup } from "@/components/AnnouncementPopup";
import { HomeNews } from "@/components/HomeNews";
import { HomeStats } from "@/components/HomeStats";
import { OpenDataHub } from "@/components/OpenDataHub";
import { PromoBanner } from "@/components/PromoBanner";
import { EServicesPreview } from "@/components/eservices/EServicesPreview";
import { ItaCta } from "@/components/ita/ItaCta";
import { getDictionary, getLocale } from "@/i18n/request";
import { navUrl } from "@/lib/nav-url";
import { buildMetadata } from "@/lib/seo";
import {
  getEServices,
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
 * 2. Hero / First Fold — promotional carousel (WCAG play/pause) + Main
 *    Highlights quick access, then the most popular e-Services.
 * 3. Main Content — a tabbed "Latest updates" feed (announcements, e-GP
 *    procurement, jobs) and the open-data hub (information center + stats).
 * 4. Footer — contact, map, social, stats, policies.
 * The full ITA transparency sections live on the dedicated /ita-portal page.
 */
export default async function Page() {
  const [dict, lang, news, eservices, notices, jobs] = await Promise.all([
    getDictionary(),
    getLocale(),
    getNews(),
    getEServices(),
    getProcurementNotices(),
    getJobOpenings(),
  ]);

  // Job announcements live in the news section under the localized
  // ประชาสัมพันธ์ (Public notice) category — the HomeNews jobs tab links there.
  const jobsCategory = news.find((item) => item.jobMeta)?.category[lang];
  const jobsViewAllHref = jobsCategory
    ? `${navUrl("news", lang)}?category=${encodeURIComponent(jobsCategory)}`
    : undefined;

  return (
    <>
      {/* Hero / First Fold — full-bleed image carousel + Main Highlights
          overlay, a gold stats band, then the icon-tile e-Service grid */}
      <PromoBanner dict={dict} lang={lang} />
      {/* Announcement popup — reuses the first hero carousel slide (homepage
          data, single source of truth); once per session, dismissible */}
      <AnnouncementPopup dict={dict} lang={lang} slide={dict.promo.slides[0]} />
      <HomeStats dict={dict} lang={lang} />
      <EServicesPreview dict={dict} lang={lang} services={eservices} />
      {/* Main Content — tabbed latest updates (announcements / e-GP /
          jobs), open-data hub, then agency contact */}
      <HomeNews
        dict={dict}
        lang={lang}
        news={news}
        notices={notices}
        jobs={jobs}
        jobsViewAllHref={jobsViewAllHref}
      />
      <OpenDataHub dict={dict} lang={lang} />
      <ItaCta dict={dict} lang={lang} />
    </>
  );
}
