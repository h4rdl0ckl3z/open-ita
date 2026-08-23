/**
 * OpenITA — Homepage section registry (Theme Engine, Phase 2).
 *
 * Maps `ThemeConfig.layout.sections` entry types to their components and
 * renders them in the configured order (THEME_ENGINE.md §9). The homepage
 * (`src/app/[lang]/page.tsx`) only fetches the shared data bundle and calls
 * `renderSections` — the hero and announcement popup stay outside the
 * registry (hero presets land in Phase 2 via `heroStyle`).
 *
 * Server-only module: every registered component is a Server Component
 * (except `HomeNews`, which is a client leaf receiving serializable props).
 */

import type { ComponentType } from "react";

import { HomeAnnouncements } from "@/components/HomeAnnouncements";
import { HomeNews } from "@/components/HomeNews";
import { HomeStats } from "@/components/HomeStats";
import { OpenDataHub } from "@/components/OpenDataHub";
import { ContactMapSection } from "@/components/sections/ContactMapSection";
import { FeaturesSection } from "@/components/sections/FeaturesSection";
import { PhotoGallerySection } from "@/components/sections/PhotoGallerySection";
import { PricingSection } from "@/components/sections/PricingSection";
import { QuickLinksSection } from "@/components/sections/QuickLinksSection";
import { VideoHighlightSection } from "@/components/sections/VideoHighlightSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { EServicesPreview } from "@/components/eservices/EServicesPreview";
import { ItaCta } from "@/components/ita/ItaCta";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";
import type {
  EService,
  JobOpening,
  NewsItem,
  ProcurementItem,
  SectionType,
  ThemeSection,
} from "@/types/open-ita";

/**
 * Shared data bundle the homepage passes to every registered section.
 * Each section consumes only the props it declares; extra props are ignored.
 */
export interface SectionRenderProps {
  dict: Dictionary;
  lang: Locale;
  news: NewsItem[];
  /** e-Service list — matches the `services` prop of `EServicesPreview`. */
  services: EService[];
  notices: ProcurementItem[];
  jobs: JobOpening[];
  jobsViewAllHref?: string;
}

/**
 * Section type → component. Corporate types (features/testimonials/pricing/
 * contact-map) land in Phase 4 and fetch their own content via
 * `getCorporateContent()` (they render nothing when that content is empty).
 * `renderSections` skips unknown entries, so a theme referencing a future
 * type stays forward-compatible.
 */
const SECTION_COMPONENTS: Partial<
  Record<SectionType, ComponentType<SectionRenderProps>>
> = {
  stats: HomeStats,
  "e-service-grid": EServicesPreview,
  "news-feed": HomeNews,
  announcements: HomeAnnouncements,
  "open-data": OpenDataHub,
  "gov-ita": ItaCta,
  "photo-gallery": PhotoGallerySection,
  "video-highlight": VideoHighlightSection,
  "quick-links": QuickLinksSection,
  features: FeaturesSection,
  testimonials: TestimonialsSection,
  pricing: PricingSection,
  "contact-map": ContactMapSection,
};

/**
 * Fallback homepage section order when no theme is configured (production:
 * `getOrgTheme()` returns undefined). Keep in sync with `mockTheme.sections`
 * in `src/data/mock-data.ts` — this mirrors today's hardcoded homepage.
 */
export const FALLBACK_HOME_SECTIONS: ThemeSection[] = [
  { id: "sec-stats", type: "stats", visible: true, order: 1 },
  { id: "sec-eservices", type: "e-service-grid", visible: true, order: 2 },
  { id: "sec-news", type: "news-feed", visible: true, order: 3 },
  { id: "sec-open-data", type: "open-data", visible: true, order: 4 },
  { id: "sec-ita", type: "gov-ita", visible: true, order: 5 },
];

/**
 * Renders the theme's homepage sections: visible only, ordered by `order`,
 * unknown types skipped. `sections` is cloned before sorting so the theme's
 * stored array is never mutated.
 */
export function renderSections(
  sections: ThemeSection[],
  props: SectionRenderProps,
) {
  return [...sections]
    .filter((section) => section.visible)
    .sort((a, b) => a.order - b.order)
    .map((section) => {
      const Component = SECTION_COMPONENTS[section.type];
      return Component ? <Component key={section.id} {...props} /> : null;
    });
}
