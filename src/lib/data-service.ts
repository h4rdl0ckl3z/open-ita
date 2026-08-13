/**
 * OpenITA — Data layer.
 * All data operations MUST pass through this module.
 * It inspects `SITE_CONFIG.isDemoMode` to switch between the bundled mock
 * dataset and real database/API queries. UI components must never import
 * `mock-data.ts` directly.
 */

import { DEFAULT_SITE_CONFIG, SITE_CONFIG } from "./config";
import {
  mockArchiveReports,
  mockCorporateContent,
  mockDocuments,
  mockEServices,
  mockIndicators,
  mockNews,
  mockProcurementNotices,
  mockStats,
  mockTheme,
  mockThemePresets,
} from "@/data/mock-data";
import { readThemeOverride, writeThemeOverride } from "./theme-override";
import type {
  ArchiveReport,
  CorporateContent,
  EService,
  EServiceCategory,
  ItaCategory,
  ItaDocument,
  ItaIndicator,
  JobOpening,
  NewsItem,
  OrgStats,
  ProcurementNotice,
  SiteConfig,
  ThemeConfig,
  ThemePreset,
  WebConfig,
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

/**
 * Queries the org's webconfig row from the `web_config` table. Lazy imports
 * the DB modules and is guarded by `DATABASE_URL`, so it never opens a
 * connection during the static build when the env var is unset.
 */
async function queryWebConfigRow(): Promise<WebConfig | undefined> {
  if (!process.env.DATABASE_URL) return undefined;

  const [{ webConfig }, { db }, { eq }] = await Promise.all([
    import("@/db/schema/settings"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const rows = await db
    .select()
    .from(webConfig)
    .where(eq(webConfig.organizationId, SITE_CONFIG.organizationId))
    .limit(1);
  const row = rows[0];
  if (!row) return undefined;

  return {
    organizationId: row.organizationId,
    egpId: row.egpId,
    orgType: row.orgType,
    theme: row.theme,
    themeVersion: row.themeVersion,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    siteConfig: row.siteConfig,
  };
}

/** Demo-mode webconfig derived from the editor-saved override file (fallback) or `mockTheme`. */
function demoWebConfig(): WebConfig {
  const theme = readThemeOverride() ?? mockTheme;
  return {
    organizationId: SITE_CONFIG.organizationId,
    egpId: SITE_CONFIG.egpId,
    orgType: theme.orgType,
    theme,
    themeVersion: theme.version,
    publishedAt: null,
    siteConfig: DEFAULT_SITE_CONFIG,
  };
}

/**
 * Deep-merges the admin-editable `siteConfig` overrides (from the webconfig
 * row) over the `DEFAULT_SITE_CONFIG` baseline, so a partial DB document
 * (e.g. only `contact.email` changed) never blanks out the other defaults.
 */
function mergeSiteConfig(overrides: SiteConfig | null): SiteConfig {
  if (!overrides) return DEFAULT_SITE_CONFIG;
  return {
    ...DEFAULT_SITE_CONFIG,
    ...overrides,
    orgName: { ...DEFAULT_SITE_CONFIG.orgName, ...overrides.orgName },
    orgShort: { ...DEFAULT_SITE_CONFIG.orgShort, ...overrides.orgShort },
    contact: {
      ...DEFAULT_SITE_CONFIG.contact,
      ...overrides.contact,
      address: { ...DEFAULT_SITE_CONFIG.contact.address, ...overrides.contact.address },
      hours: { ...DEFAULT_SITE_CONFIG.contact.hours, ...overrides.contact.hours },
    },
    externalLinks: {
      nacc: { ...DEFAULT_SITE_CONFIG.externalLinks.nacc, ...overrides.externalLinks.nacc },
      itas: { ...DEFAULT_SITE_CONFIG.externalLinks.itas, ...overrides.externalLinks.itas },
    },
    social: {
      facebook: { ...DEFAULT_SITE_CONFIG.social.facebook, ...overrides.social.facebook },
      line: { ...DEFAULT_SITE_CONFIG.social.line, ...overrides.social.line },
      youtube: { ...DEFAULT_SITE_CONFIG.social.youtube, ...overrides.social.youtube },
      x: { ...DEFAULT_SITE_CONFIG.social.x, ...overrides.social.x },
    },
  };
}

/**
 * The effective site configuration for the org: `DEFAULT_SITE_CONFIG` with
 * the webconfig row's `site_config` overrides applied (admin-editable). With
 * no DB, an unseeded row or in demo mode this returns the code defaults.
 */
export async function getSiteConfig(): Promise<SiteConfig> {
  const config = await getWebConfig();
  return mergeSiteConfig(config?.siteConfig ?? null);
}

/**
 * Persist admin-edited site configuration overrides onto the org's webconfig
 * row (`site_config` JSONB column). Requires a configured DB with a seeded
 * webconfig row — unlike the theme, there is no no-DB demo fallback, so
 * callers should surface the error when no database is available.
 */
export async function publishSiteConfig(siteConfig: SiteConfig): Promise<void> {
  if (!process.env.DATABASE_URL) {
    throw new Error("No DATABASE_URL configured — cannot persist site config");
  }
  const [{ webConfig }, { db }, { eq }] = await Promise.all([
    import("@/db/schema/settings"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const updated = await db
    .update(webConfig)
    .set({ siteConfig })
    .where(eq(webConfig.organizationId, SITE_CONFIG.organizationId))
    .returning({ organizationId: webConfig.organizationId });
  if (updated.length === 0) {
    throw new Error("webconfig row not found — run `npm run db:seed` first");
  }
}

/**
 * The organization's web configuration ("webconfig") row. With `DATABASE_URL`
 * set the DB is the source of truth (an empty table falls back to the demo
 * dataset); without one, demo mode derives the row from the saved override
 * file / `mockTheme`, and production returns undefined.
 */
export async function getWebConfig(): Promise<WebConfig | undefined> {
  if (process.env.DATABASE_URL) {
    const row = await queryWebConfigRow();
    if (row) return row;
  }
  if (IS_DEMO_MODE) return demoWebConfig();
  return undefined;
}

/**
 * Active Theme Engine configuration (see THEME_ENGINE.md §10). With a DB the
 * `theme` JSONB of the org's webconfig row wins; demo mode prefers the
 * editor-saved override file over `mockTheme` (theme-override.ts). `undefined`
 * → the layout skips token injection and renders globals.css defaults.
 */
export async function getOrgTheme(): Promise<ThemeConfig | undefined> {
  if (process.env.DATABASE_URL) {
    const config = await queryWebConfigRow();
    if (config?.theme) return config.theme;
  }
  if (IS_DEMO_MODE) return readThemeOverride() ?? mockTheme;
  return undefined;
}

/**
 * Publish a Theme Engine configuration — the editor's write path (admin).
 *
 * Bumps the version and persists the theme: with `DATABASE_URL` the org's
 * `web_config` row is upserted (theme JSONB + `themeVersion` + `publishedAt`);
 * without one, the demo `theme-override.json` file is written so the no-DB
 * demo flow keeps working (theme-override.ts). Returns the new version.
 */
export async function publishTheme(theme: ThemeConfig): Promise<number> {
  const current = await getOrgTheme();
  const version = (current?.version ?? 0) + 1;
  const next = { ...theme, version };

  if (!process.env.DATABASE_URL) {
    writeThemeOverride(next);
    return version;
  }

  const [{ webConfig }, { db }, { sql }] = await Promise.all([
    import("@/db/schema/settings"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  await db
    .insert(webConfig)
    .values({
      organizationId: SITE_CONFIG.organizationId,
      egpId: SITE_CONFIG.egpId,
      orgType: next.orgType,
      theme: next,
      themeVersion: version,
      publishedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: webConfig.organizationId,
      set: {
        egpId: sql`excluded.egp_id`,
        orgType: sql`excluded.org_type`,
        theme: sql`excluded.theme`,
        themeVersion: sql`excluded.theme_version`,
        publishedAt: sql`excluded.published_at`,
      },
    });
  return version;
}

/** Selectable theme presets for the theme editor (Phase 3). */
export async function getThemePresets(): Promise<ThemePreset[]> {
  if (IS_DEMO_MODE) return mockThemePresets;
  // TODO: replace with a real query (database / API) when available.
  return [];
}

/**
 * Corporate homepage section content (Theme Engine Phase 4 — features /
 * testimonials / pricing). Sections render nothing when a list is empty, so
 * an empty result degrades gracefully in production before the query lands.
 */
export async function getCorporateContent(): Promise<CorporateContent> {
  if (IS_DEMO_MODE) return mockCorporateContent;
  // TODO: replace with a real query (database / API) when available.
  return { features: [], testimonials: [], pricing: [] };
}
