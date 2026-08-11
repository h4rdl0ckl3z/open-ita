import type { MetadataRoute } from "next";

import { SITE_CONFIG } from "@/lib/config";
import { locales } from "@/i18n/config";
import { itaCodeSlug } from "@/lib/categories";
import {
  getDocuments,
  getEServices,
  getNews,
} from "@/lib/data-service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_CONFIG.siteUrl;
  const [documents, news, services] = await Promise.all([
    getDocuments(),
    getNews(),
    getEServices(),
  ]);

  const entries: MetadataRoute.Sitemap = [];

  // Static utility pages shared by both locales.
  const staticPages = [
    { path: "/ita", changeFrequency: "weekly" as const, priority: 0.9 },
    { path: "/news", changeFrequency: "daily" as const, priority: 0.8 },
    { path: "/eservices", changeFrequency: "weekly" as const, priority: 0.9 },
    { path: "/privacy", changeFrequency: "yearly" as const, priority: 0.3 },
    { path: "/terms", changeFrequency: "yearly" as const, priority: 0.3 },
    { path: "/cookies", changeFrequency: "yearly" as const, priority: 0.3 },
    { path: "/sitemap", changeFrequency: "monthly" as const, priority: 0.2 },
  ];

  for (const lang of locales) {
    const prefix = `/${lang}`;
    entries.push({ url: `${base}${prefix}`, changeFrequency: "weekly", priority: 1 });
    for (const page of staticPages) {
      entries.push({
        url: `${base}${prefix}${page.path}`,
        changeFrequency: page.changeFrequency,
        priority: page.priority,
      });
    }
    for (const service of services) {
      entries.push({
        url: `${base}${prefix}/eservices/${service.slug}`,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
    for (const doc of documents) {
      entries.push({
        url: `${base}${prefix}/ita/${itaCodeSlug(doc.itaCode)}`,
        lastModified: doc.publishDate,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
    for (const item of news) {
      entries.push({
        url: `${base}${prefix}/news/${item.id}`,
        lastModified: item.publishDate,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  return entries;
}
