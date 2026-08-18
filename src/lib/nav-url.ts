import type { Locale } from "@/i18n/config";

/**
 * Canonical locale-prefixed site URLs — the single source of truth for every
 * link on the site (main navigation, breadcrumbs, CTAs and detail pages).
 * Build URLs through these helpers instead of hardcoding `/${lang}/…`
 * strings. `NAV_PATHS` holds the main navigation entries; anchor entries
 * (`home` → `#top`, `contact` → `#contact`) target homepage sections and are
 * kept as-is.
 */
export const NAV_PATHS = {
  /** Homepage — scrolls to the top section anchor. */
  home: "#top",
  eservices: "/eservices",
  /** On-site application status lookup (basic e-services). */
  eservicesTrack: "/eservices/track",
  eservicesMy: "/eservices/my",
  ita: "/ita",
  itaPortal: "/ita-portal",
  itaReports: "/ita-reports",
  itaEvaluation: "/ita/evaluation",
  egp: "/e-gp",
  news: "/news",
  /** Event photo gallery — image albums derived from news items with media. */
  gallery: "/gallery",
  /** Homepage contact section anchor. */
  contact: "#contact",
} as const;

export type NavPathKey = keyof typeof NAV_PATHS;

/** Prefix any site path or anchor with the locale, e.g. "/ita" → "/th/ita". */
export function siteUrl(path: string, lang: Locale): string {
  return `/${lang}${path}`;
}

/** Build the locale-prefixed URL for a named nav route. */
export function navUrl(key: NavPathKey, lang: Locale): string {
  return siteUrl(NAV_PATHS[key], lang);
}

/** ITA document detail page, e.g. /ita/o33 — pass the code slug. */
export function itaDocUrl(lang: Locale, codeSlug: string): string {
  return siteUrl(`/ita/${codeSlug}`, lang);
}

/** News article detail page, e.g. /news/news-01. */
export function newsItemUrl(lang: Locale, id: string): string {
  return siteUrl(`/news/${id}`, lang);
}

/** e-Service detail page, e.g. /eservices/tax-payment. */
export function eserviceUrl(lang: Locale, slug: string): string {
  return siteUrl(`/eservices/${slug}`, lang);
}

/** Basic e-service application page, e.g. /eservices/apply/SERV-COMPLAINT. */
export function basicEServiceApplyUrl(lang: Locale, serviceCode: string): string {
  return siteUrl(`/eservices/apply/${serviceCode}`, lang);
}

/** e-GP procurement announcements hub, e.g. /e-gp. */
export function egpUrl(lang: Locale): string {
  return siteUrl("/e-gp", lang);
}

/** e-GP procurement notice detail page, e.g. /e-gp/egp-01. */
export function egpNoticeUrl(lang: Locale, id: string): string {
  return siteUrl(`/e-gp/${id}`, lang);
}

/** Legal/utility pages: privacy, terms, cookies, sitemap. */
export function policyUrl(
  lang: Locale,
  page: "privacy" | "terms" | "cookies" | "sitemap",
): string {
  return siteUrl(`/${page}`, lang);
}

/** Account/auth pages (Better Auth UI views), e.g. /auth/sign-in. */
export function authUrl(
  lang: Locale,
  view:
    | "redirect"
    | "sign-in"
    | "sign-up"
    | "sign-out"
    | "forgot-password"
    | "reset-password"
    | "reset-link-sent"
    | "verify-email",
): string {
  return siteUrl(`/auth/${view}`, lang);
}
