import type { MetadataRoute } from "next";

import { SITE_CONFIG } from "@/lib/config";
import { locales } from "@/i18n/config";
import { itaCodeSlug } from "@/lib/categories";
import {
  egpNoticeUrl,
  eserviceUrl,
  itaDocUrl,
  newsItemUrl,
  siteUrl,
} from "@/lib/nav-url";
import {
  getDocuments,
  getEServices,
  getNews,
  getProcurementNotices,
} from "@/lib/data-service";

// Required by `output: "export"` — mark this metadata route handler static.
export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_CONFIG.siteUrl;
  const [documents, news, services, notices] = await Promise.all([
    getDocuments(),
    getNews(),
    getEServices(),
    getProcurementNotices(),
  ]);

  const entries: MetadataRoute.Sitemap = [];

  // Static utility pages shared by both locales.
  const staticPages = [
    { path: "/ita", changeFrequency: "weekly" as const, priority: 0.9 },
    { path: "/ita-portal", changeFrequency: "weekly" as const, priority: 0.8 },
    { path: "/news", changeFrequency: "daily" as const, priority: 0.8 },
    { path: "/gallery", changeFrequency: "weekly" as const, priority: 0.6 },
    { path: "/eservices", changeFrequency: "weekly" as const, priority: 0.9 },
    { path: "/e-gp", changeFrequency: "weekly" as const, priority: 0.7 },
    { path: "/privacy", changeFrequency: "yearly" as const, priority: 0.3 },
    { path: "/terms", changeFrequency: "yearly" as const, priority: 0.3 },
    { path: "/cookies", changeFrequency: "yearly" as const, priority: 0.3 },
    { path: "/sitemap", changeFrequency: "monthly" as const, priority: 0.2 },
    { path: "/notifications", changeFrequency: "monthly" as const, priority: 0.3 },
  ];

  for (const lang of locales) {
    entries.push({
      url: `${base}${siteUrl("", lang)}`,
      changeFrequency: "weekly",
      priority: 1,
    });
    for (const page of staticPages) {
      entries.push({
        url: `${base}${siteUrl(page.path, lang)}`,
        changeFrequency: page.changeFrequency,
        priority: page.priority,
      });
    }
    for (const service of services) {
      entries.push({
        url: `${base}${eserviceUrl(lang, service.slug)}`,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
    for (const notice of notices) {
      entries.push({
        url: `${base}${egpNoticeUrl(lang, notice.id)}`,
        lastModified: notice.publishDate,
        changeFrequency: "weekly",
        priority: 0.6,
      });
    }
    for (const doc of documents) {
      entries.push({
        url: `${base}${itaDocUrl(lang, itaCodeSlug(doc.itaCode))}`,
        lastModified: doc.publishDate,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
    for (const item of news) {
      entries.push({
        url: `${base}${newsItemUrl(lang, item.id)}`,
        lastModified: item.publishDate,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  return entries;
}
