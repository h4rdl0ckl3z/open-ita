import type { MetadataRoute } from "next";

import { SITE_CONFIG } from "@/lib/config";
import { locales } from "@/i18n/config";
import { itaCodeSlug } from "@/lib/categories";
import { getDocuments, getNews } from "@/lib/data-service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_CONFIG.siteUrl;
  const [documents, news] = await Promise.all([getDocuments(), getNews()]);

  const entries: MetadataRoute.Sitemap = [];

  for (const lang of locales) {
    const prefix = `/${lang}`;
    entries.push({ url: `${base}${prefix}`, changeFrequency: "weekly", priority: 1 });
    entries.push({
      url: `${base}${prefix}/ita`,
      changeFrequency: "weekly",
      priority: 0.9,
    });
    entries.push({
      url: `${base}${prefix}/news`,
      changeFrequency: "daily",
      priority: 0.8,
    });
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
