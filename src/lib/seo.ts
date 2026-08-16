import type { Metadata } from "next";

import { SITE_CONFIG } from "./config";
import { getLocalizedText } from "./i18n-utils";
import { newsItemUrl, siteUrl } from "./nav-url";
import type { Locale } from "@/i18n/config";

const OG_IMAGE = "/og-image.png";

export interface SeoOptions {
  lang: Locale;
  /** Route path relative to the locale prefix, e.g. "/ita/o33" or "" for home. */
  path: string;
  title: string;
  description: string;
  /** Optional page-specific image (absolute or root-relative path). */
  image?: string;
  /** Open Graph type — use "article" on news detail pages. */
  type?: "website" | "article";
}

function absolute(path: string): string {
  return new URL(path, SITE_CONFIG.siteUrl).toString();
}

/**
 * Build a full Metadata object with canonical URL, hreflang alternates and
 * Open Graph / Twitter cards, based on a locale-prefixed route path.
 */
export function buildMetadata({
  lang,
  path,
  title,
  description,
  image = OG_IMAGE,
  type = "website",
}: SeoOptions): Metadata {
  const route = `/${path}`.replace(/\/{2,}/g, "/");
  // Self-referential canonical for this locale version (never an unprefixed URL,
  // which would 307-redirect back here via the locale proxy).
  const selfUrl = absolute(siteUrl(route, lang));
  const imageUrl = absolute(image);

  return {
    metadataBase: new URL(SITE_CONFIG.siteUrl),
    title,
    description,
    alternates: {
      canonical: selfUrl,
      languages: {
        th: absolute(`/th${route}`),
        en: absolute(`/en${route}`),
        "x-default": absolute(`/th${route}`),
      },
    },
    openGraph: {
      type,
      locale: lang === "th" ? "th_TH" : "en_US",
      url: selfUrl,
      siteName: getLocalizedText(SITE_CONFIG.orgName, lang),
      title,
      description,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: getLocalizedText(SITE_CONFIG.orgName, lang) }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

/** Shared JSON-LD for the organisation (rendered in the root layout). */
export function orgJsonLd(lang: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "GovernmentOrganization",
    name: getLocalizedText(SITE_CONFIG.orgName, lang),
    alternateName: getLocalizedText(SITE_CONFIG.orgShort, lang),
    url: absolute(siteUrl("", lang)),
    email: SITE_CONFIG.contact.email,
    telephone: SITE_CONFIG.contact.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: getLocalizedText(SITE_CONFIG.contact.address, lang),
      addressCountry: "TH",
    },
  };
}

/** JSON-LD for a news article (rendered on the news detail page). */
export function newsArticleJsonLd(lang: Locale, newsId: string, data: {
  headline: string;
  description: string;
  datePublished: string;
  category: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: data.headline,
    description: data.description,
    datePublished: data.datePublished,
    dateModified: data.datePublished,
    articleSection: data.category,
    inLanguage: lang,
    mainEntityOfPage: absolute(newsItemUrl(lang, newsId)),
    publisher: {
      "@type": "GovernmentOrganization",
      name: getLocalizedText(SITE_CONFIG.orgName, lang),
      url: absolute(siteUrl("", lang)),
    },
  };
}
