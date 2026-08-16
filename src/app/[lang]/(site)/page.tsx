import type { Metadata } from "next";

import { AnnouncementPopup } from "@/components/AnnouncementPopup";
import { getDictionary, getLocale } from "@/i18n/request";
import { getLocalizedText } from "@/lib/i18n-utils";
import { navUrl } from "@/lib/nav-url";
import { buildMetadata } from "@/lib/seo";
import {
  getEServices,
  getJobOpenings,
  getNews,
  getOrgTheme,
  getProcurementNotices,
} from "@/lib/data-service";
import { renderHero } from "@/lib/hero-registry";
import { FALLBACK_HOME_SECTIONS, renderSections } from "@/lib/section-registry";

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
 * 3. Main Content — sections rendered from the Theme Engine registry
 *    (`layout.sections`: order + visibility; see src/lib/section-registry.tsx).
 * 4. Footer — contact, map, social, stats, policies.
 * The full ITA transparency sections live on the dedicated /ita-portal page.
 */
export default async function Page() {
  const [dict, lang, theme, news, eservices, notices, jobs] = await Promise.all([
    getDictionary(),
    getLocale(),
    getOrgTheme(),
    getNews(),
    getEServices(),
    getProcurementNotices(),
    getJobOpenings(),
  ]);

  // Job announcements live in the news section under the localized
  // ประชาสัมพันธ์ (Public notice) category — the jobs panel links there.
  const jobsCategory = getLocalizedText(
    news.find((item) => item.jobMeta)?.category,
    lang,
  );
  const jobsViewAllHref = jobsCategory
    ? `${navUrl("news", lang)}?category=${encodeURIComponent(jobsCategory)}`
    : undefined;

  // Theme-driven hero + section order (falls back to the pre-engine homepage
  // when no theme is configured, e.g. production before a DB query exists).
  const heroStyle = theme?.layout.heroStyle;
  const sections = theme?.layout.sections ?? FALLBACK_HOME_SECTIONS;

  return (
    <>
      {/* Hero / First Fold — selected by the theme's heroStyle (gov-slider
          carousel by default, or the search-centric / executive-split
          presets) */}
      {renderHero(heroStyle, { dict, lang })}
      {/* Announcement popup — reuses the first hero carousel slide (homepage
          data, single source of truth); once per session, dismissible */}
      <AnnouncementPopup dict={dict} lang={lang} slide={dict.promo.slides[0]} />
      {/* Main Content — ordered, toggleable sections from the theme registry */}
      {renderSections(sections, {
        dict,
        lang,
        news,
        services: eservices,
        notices,
        jobs,
        jobsViewAllHref,
      })}
    </>
  );
}
