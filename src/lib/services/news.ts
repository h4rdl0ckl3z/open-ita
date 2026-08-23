/**
 * OpenITA — News service (posts / news feed).
 *
 * Extracted from `data-service.ts` — provides public getters for news
 * items with DB-first + demo-mock fallback.
 */

import { unstable_cache } from "next/cache";

import { mockNews } from "@/data/mock-data";
import type { JobOpening, NewsItem } from "@/types/open-ita";
import type { ItaDocument } from "@/types/ita";
import { IS_DEMO_MODE, queryOr } from "./_shared";

/* --------------------------------------------------------------------------
   Cross-link category mappings (used by documents ↔ news)
   -------------------------------------------------------------------------- */

/** document category → news categories (canonical `th` labels). */
export const NEWS_CATEGORIES_BY_DOC_CATEGORY: Record<string, string[]> = {
  policy: ["ประกาศ", "ประชาสัมพันธ์"],
  procurement: ["จัดซื้อจัดจ้าง"],
  hr: ["ประกาศ", "กิจกรรม"],
  budget: ["ประกาศ", "ประชาสัมพันธ์"],
};

/** news category (th) → document categories. */
export const DOC_CATEGORIES_BY_NEWS_CATEGORY: Record<string, string[]> = {
  ประกาศ: ["policy", "hr", "budget"],
  ประชาสัมพันธ์: ["policy", "budget"],
  จัดซื้อจัดจ้าง: ["procurement"],
  กิจกรรม: ["hr"],
};

/* --------------------------------------------------------------------------
   DB query helpers
   -------------------------------------------------------------------------- */

async function queryNews(): Promise<NewsItem[]> {
  const [{ posts }, { getDb }, { desc }] = await Promise.all([
    import("@/db/schema/content"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const rows = await db
    .select()
    .from(posts)
    .orderBy(desc(posts.publishDate));
  return rows.map((row) => ({
    id: row.id,
    itaId: row.itaId ?? undefined,
    title: row.title,
    excerpt: row.excerpt,
    body: row.body,
    category: row.category,
    publishDate: row.publishDate,
    fileUrl: row.fileUrl ?? undefined,
    fileSize: row.fileSize ?? undefined,
    media: row.media ?? undefined,
    jobMeta: row.jobMeta ?? undefined,
    content: row.content ?? undefined,
  }));
}

/** Cross-request `posts` rows — cached with the `news` tag for read-your-own-writes. */
const queryNewsCached = unstable_cache(
  () => queryOr(() => queryNews(), []),
  ["news-rows"],
  { tags: ["news"], revalidate: 60 },
);

/* --------------------------------------------------------------------------
   Public API
   -------------------------------------------------------------------------- */

export async function getNews(): Promise<NewsItem[]> {
  if (process.env.DATABASE_URL) {
    const rows = await queryNewsCached();
    if (rows.length > 0) return rows;
  }
  if (IS_DEMO_MODE) return mockNews;
  return [];
}

export async function getNewsById(id: string): Promise<NewsItem | undefined> {
  const news = await getNews();
  return news.find((item) => item.id === id);
}

/**
 * Photo albums for the /gallery page — news items that carry a cover image
 * (event posts with media), newest first.
 */
export async function getGalleryAlbums(): Promise<NewsItem[]> {
  const news = await getNews();
  return news
    .filter((item) => {
      const media = item.media;
      return Boolean(
        media?.coverImage ||
          media?.localized?.th?.coverImage ||
          media?.localized?.en?.coverImage,
      );
    })
    .sort((a, b) => b.publishDate.localeCompare(a.publishDate));
}

export async function getRelatedNews(
  item: NewsItem,
  limit = 3,
): Promise<NewsItem[]> {
  const news = await getNews();
  return news
    .filter(
      (candidate) =>
        candidate.id !== item.id &&
        candidate.category.th === item.category.th,
    )
    .sort((a, b) => b.publishDate.localeCompare(a.publishDate))
    .slice(0, limit);
}

/** News stories that cover this document's category (cross-link for /ita/[code]). */
export async function getRelatedNewsForDocument(
  document: ItaDocument,
  limit = 3,
): Promise<NewsItem[]> {
  const allowed = NEWS_CATEGORIES_BY_DOC_CATEGORY[document.category];
  const news = await getNews();
  return news
    .filter((item) => allowed.includes(item.category.th))
    .sort((a, b) => b.publishDate.localeCompare(a.publishDate))
    .slice(0, limit);
}

/**
 * Job vacancies for the homepage Main Content. Job announcements are
 * NewsItems under the ประชาสัมพันธ์ category (so they also appear at
 * /news?category=ประชาสัมพันธ์); the panel view is derived from them to
 * keep both surfaces in sync.
 */
export async function getJobOpenings(limit = 4): Promise<JobOpening[]> {
  const news = await getNews();
  return news
    .filter(
      (item): item is NewsItem & { jobMeta: NonNullable<NewsItem["jobMeta"]> } =>
        Boolean(item.jobMeta),
    )
    .sort((a, b) => b.publishDate.localeCompare(a.publishDate))
    .slice(0, limit)
    .map((item) => ({
      id: item.id,
      title: item.title,
      department: item.jobMeta.department,
      type: item.jobMeta.type,
      publishDate: item.publishDate,
      deadline: item.jobMeta.deadline,
      fileUrl: item.fileUrl,
      fileSize: item.fileSize,
    }));
}

/** Documents that relate to this news story's category (cross-link for /news/[id]). */
export async function getRelatedDocumentsForNews(
  item: NewsItem,
  limit = 3,
): Promise<ItaDocument[]> {
  const { getDocuments } = await import("./documents");
  const allowed = DOC_CATEGORIES_BY_NEWS_CATEGORY[item.category.th] ?? [];
  const documents = await getDocuments();
  return documents
    .filter((doc) => allowed.includes(doc.category))
    .sort((a, b) => b.publishDate.localeCompare(a.publishDate))
    .slice(0, limit);
}
