/**
 * OpenITA — Data layer.
 * All data operations MUST pass through this module.
 * It inspects `SITE_CONFIG.isDemoMode` to switch between the bundled mock
 * dataset and real database/API queries. UI components must never import
 * `mock-data.ts` directly.
 */

import { SITE_CONFIG } from "./config";
import {
  mockArchiveReports,
  mockDocuments,
  mockEServices,
  mockIndicators,
  mockNews,
  mockProcurementNotices,
  mockStats,
} from "@/data/mock-data";
import type {
  ArchiveReport,
  EService,
  EServiceCategory,
  ItaCategory,
  ItaDocument,
  ItaIndicator,
  JobOpening,
  NewsItem,
  OrgStats,
  ProcurementNotice,
} from "@/types/open-ita";

const IS_DEMO_MODE = SITE_CONFIG.isDemoMode;

export async function getDocuments(): Promise<ItaDocument[]> {
  if (IS_DEMO_MODE) return mockDocuments;
  // TODO: replace with a real query (database / API) when available.
  return [];
}

export async function getDocumentByCode(
  code: string,
): Promise<ItaDocument | undefined> {
  const documents = await getDocuments();
  const normalized = code.trim().toUpperCase();
  return documents.find((doc) => doc.itaCode.toUpperCase() === normalized);
}

export async function getRelatedDocuments(
  document: ItaDocument,
  limit = 3,
): Promise<ItaDocument[]> {
  const documents = await getDocuments();
  return documents
    .filter((doc) => doc.category === document.category && doc.id !== document.id)
    .sort((a, b) => b.publishDate.localeCompare(a.publishDate))
    .slice(0, limit);
}

export async function getRecentDocuments(limit = 5): Promise<ItaDocument[]> {
  const documents = await getDocuments();
  return [...documents]
    .sort((a, b) => b.publishDate.localeCompare(a.publishDate))
    .slice(0, limit);
}

export async function getNews(): Promise<NewsItem[]> {
  if (IS_DEMO_MODE) return mockNews;
  return [];
}

export async function getNewsById(id: string): Promise<NewsItem | undefined> {
  const news = await getNews();
  return news.find((item) => item.id === id);
}

/**
 * Photo albums for the /gallery page — news items that carry a cover image
 * (event posts with media), newest first. Every album links back to its news
 * detail page, so the gallery is always in sync with the news dataset.
 */
export async function getGalleryAlbums(): Promise<NewsItem[]> {
  const news = await getNews();
  return news
    .filter((item) => Boolean(item.media?.coverImage))
    .sort((a, b) => b.publishDate.localeCompare(a.publishDate));
}

/** Public procurement (e-GP) announcements — homepage Main Content + /e-gp hub, newest first. */
export async function getProcurementNotices(
  limit?: number,
): Promise<ProcurementNotice[]> {
  if (IS_DEMO_MODE) {
    const sorted = [...mockProcurementNotices].sort((a, b) =>
      b.publishDate.localeCompare(a.publishDate),
    );
    return limit ? sorted.slice(0, limit) : sorted;
  }
  // TODO: replace with a real query (database / API) when available.
  return [];
}

/** Single procurement notice for the /e-gp/[id] detail page. */
export async function getProcurementNoticeById(
  id: string,
): Promise<ProcurementNotice | undefined> {
  const notices = await getProcurementNotices();
  return notices.find((notice) => notice.id === id);
}

/** Other procurement notices, newest first (detail-page “other notices”). */
export async function getRelatedProcurementNotices(
  notice: ProcurementNotice,
  limit = 3,
): Promise<ProcurementNotice[]> {
  const notices = await getProcurementNotices();
  return notices
    .filter((candidate) => candidate.id !== notice.id)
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

/**
 * Cross-link mapping: document category → news categories (canonical `th`
 * labels, since news categories are free-form localized strings).
 */
const NEWS_CATEGORIES_BY_DOC_CATEGORY: Record<ItaCategory, string[]> = {
  policy: ["ประกาศ", "ประชาสัมพันธ์"],
  procurement: ["จัดซื้อจัดจ้าง"],
  hr: ["ประกาศ", "กิจกรรม"],
  budget: ["ประกาศ", "ประชาสัมพันธ์"],
};

const DOC_CATEGORIES_BY_NEWS_CATEGORY: Record<string, ItaCategory[]> = {
  ประกาศ: ["policy", "hr", "budget"],
  ประชาสัมพันธ์: ["policy", "budget"],
  จัดซื้อจัดจ้าง: ["procurement"],
  กิจกรรม: ["hr"],
};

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

/** Documents that relate to this news story's category (cross-link for /news/[id]). */
export async function getRelatedDocumentsForNews(
  item: NewsItem,
  limit = 3,
): Promise<ItaDocument[]> {
  const allowed = DOC_CATEGORIES_BY_NEWS_CATEGORY[item.category.th] ?? [];
  const documents = await getDocuments();
  return documents
    .filter((doc) => allowed.includes(doc.category))
    .sort((a, b) => b.publishDate.localeCompare(a.publishDate))
    .slice(0, limit);
}

export async function getIndicators(): Promise<ItaIndicator[]> {
  if (IS_DEMO_MODE) return mockIndicators;
  return [];
}

export async function getOrgStats(): Promise<OrgStats> {
  if (IS_DEMO_MODE) return mockStats;
  return { indicatorsTotal: 0, documentsTotal: 0, downloadsTotal: 0, transparencyScore: 0 };
}

export async function getCategoryCounts(): Promise<Record<ItaCategory, number>> {
  const documents = await getDocuments();
  return documents.reduce<Record<ItaCategory, number>>(
    (counts, doc) => {
      counts[doc.category] += 1;
      return counts;
    },
    { policy: 0, procurement: 0, hr: 0, budget: 0 },
  );
}

export async function getArchiveReports(): Promise<ArchiveReport[]> {
  if (IS_DEMO_MODE) return mockArchiveReports;
  return [];
}

export async function getEServices(): Promise<EService[]> {
  if (IS_DEMO_MODE) return mockEServices;
  return [];
}

export async function getEServiceBySlug(
  slug: string,
): Promise<EService | undefined> {
  const services = await getEServices();
  return services.find((service) => service.slug === slug);
}

/** Other services in the same category (for the detail page). */
export async function getRelatedEServices(
  service: EService,
  limit = 3,
): Promise<EService[]> {
  const services = await getEServices();
  return services
    .filter((candidate) => candidate.category === service.category && candidate.id !== service.id)
    .slice(0, limit);
}

export async function getEServiceCategoryCounts(): Promise<
  Record<EServiceCategory, number>
> {
  const services = await getEServices();
  return services.reduce<Record<EServiceCategory, number>>(
    (counts, service) => {
      counts[service.category] += 1;
      return counts;
    },
    { citizen: 0, business: 0, tracking: 0 },
  );
}
