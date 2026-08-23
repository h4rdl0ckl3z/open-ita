/**
 * OpenITA — Data layer.
 * All data operations MUST pass through this module.
 * It inspects `SITE_CONFIG.isDemoMode` to switch between the bundled mock
 * dataset and real database/API queries. UI components must never import
 * `mock-data.ts` directly.
 */

import { cache } from "react";
import { unstable_cache } from "next/cache";

import { DEFAULT_SITE_CONFIG, SITE_CONFIG, WEB_CONFIG_ID } from "./config";
import {
  mockArchiveReports,
  mockCorporateContent,
  mockDocuments,
  mockIndicators,
  mockDynamicPages,
  mockNews,
  mockProcurementItems,
  mockStats,
  mockTheme,
  mockThemePresets,
} from "@/data/mock-data";
import { mockBasicEServices, mockEServices } from "@/data/mock-eservices";
import { readThemeOverride, writeThemeOverride } from "./theme-override";
import type {
  ArchiveReport,
  CorporateContent,
  EService,
  EServiceCategory,
  JobOpening,
  LocalizedText,
  NewsItem,
  OrgStats,
  ProcurementItem,
  SiteConfig,
  ThemeConfig,
  ThemePreset,
  WebConfig,
} from "@/types/open-ita";
import type { ItaDocumentRow, ItaYearRow } from "@/db/schema/ita";
import type {
  ItaCategory,
  ItaDocument,
  ItaGroup,
  ItaIndicator,
  ItaStatus,
} from "@/types/ita";
import type { SysAuditLogRow } from "@/db/schema/approval";
import type { EServiceRow } from "@/db/schema/content";
import type {
  BasicEServiceApprovalStepRow,
  BasicEServiceAuditLogRow,
  BasicEServiceRow,
  BasicEServiceSubmissionRow,
} from "@/db/schema/e-service-basic";
import type { PagesRow } from "@/db/schema/pages";
import type { ThemeSettingsConfig } from "@/db/schema/theme-settings";
import type { DynamicBlock, SysNavigationRow } from "@/db/schema/navigation";
import { getLocalizedText } from "./i18n-utils";
import { getNavLinks, type NavLink } from "./nav-link";
import { navUrl, siteUrl } from "./nav-url";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";
import type { AnyPgTable } from "drizzle-orm/pg-core";

const IS_DEMO_MODE = SITE_CONFIG.isDemoMode;

/**
 * Runs a DB-backed query, returning `fallback` when the database is
 * unreachable. `next build` performs static generation without a live
 * Postgres (e.g. `DATABASE_URL` is set in `.env` but the server is not
 * running), so a query that throws (ECONNREFUSED) must degrade to the same
 * empty result the no-`DATABASE_URL` path uses — the getters below already
 * fall back to demo mocks or an empty list — instead of crashing the build.
 */
async function queryOr<T>(run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await run();
  } catch (error) {
    console.error("[data-service] DB query failed — using fallback:", error);
    return fallback;
  }
}

export async function getDocuments(): Promise<ItaDocument[]> {
  if (process.env.DATABASE_URL) {
    const rows = await queryOr(() => queryDocuments(), []);
    if (rows.length > 0) return rows;
  }
  if (IS_DEMO_MODE) return mockDocuments;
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

/** Cross-request `posts` rows for the news feed — cached with the `news`
 *  tag so post-actions' `updateTag("news")` refreshes every public surface
 *  immediately (read-your-own-writes). The 60s window self-heals stale
 *  entries (e.g. a build-time empty result before Postgres is up). */
const queryNewsCached = unstable_cache(
  () => queryOr(() => queryNews(), []),
  ["news-rows"],
  { tags: ["news"], revalidate: 60 },
);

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
 * (event posts with media), newest first. Every album links back to its news
 * detail page, so the gallery is always in sync with the news dataset.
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

/** Public procurement (e-GP) announcements — homepage Main Content + /e-gp hub, newest first. */
export async function getProcurementItems(
  limit?: number,
): Promise<ProcurementItem[]> {
  let notices: ProcurementItem[];
  if (process.env.DATABASE_URL) {
    notices = await queryOr(() => queryProcurementItems(), []);
    if (notices.length === 0 && IS_DEMO_MODE) notices = mockProcurementItems;
  } else {
    notices = IS_DEMO_MODE ? mockProcurementItems : [];
  }
  const sorted = [...notices].sort((a, b) =>
    b.publishDate.localeCompare(a.publishDate),
  );
  return limit ? sorted.slice(0, limit) : sorted;
}

/** Single procurement notice for the /e-gp/[id] detail page. */
export async function getProcurementItemById(
  id: string,
): Promise<ProcurementItem | undefined> {
  const notices = await getProcurementItems();
  return notices.find((notice) => notice.id === id);
}

/** Other procurement notices, newest first (detail-page “other notices”). */
export async function getRelatedProcurementItems(
  notice: ProcurementItem,
  limit = 3,
): Promise<ProcurementItem[]> {
  const notices = await getProcurementItems();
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
  if (process.env.DATABASE_URL) {
    const rows = await queryOr(() => queryIndicators(), []);
    if (rows.length > 0) return rows;
  }
  if (IS_DEMO_MODE) return mockIndicators;
  return [];
}

export async function getOrgStats(): Promise<OrgStats> {
  if (process.env.DATABASE_URL) {
    const [documents, indicators, reports] = await Promise.all([
      queryOr(() => queryDocuments(), []),
      queryOr(() => queryIndicators(), []),
      queryOr(() => queryArchiveReports(), []),
    ]);
    if (documents.length > 0 || indicators.length > 0) {
      return {
        indicatorsTotal: indicators.length,
        documentsTotal: documents.length,
        // Display-only cumulative counter — no persisted column; keep the
        // mock constant as the baseline.
        downloadsTotal: mockStats.downloadsTotal,
        // Newest report's score drives the band (matches the mock invariant).
        transparencyScore: reports[0]?.score ?? mockStats.transparencyScore,
      };
    }
  }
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
  if (process.env.DATABASE_URL) {
    const rows = await queryOr(() => queryArchiveReports(), []);
    if (rows.length > 0) return rows;
  }
  if (IS_DEMO_MODE) return mockArchiveReports;
  return [];
}

/** One point of the admin ITA score-trend chart. */
export interface ItaScoreTrendPoint {
  year: number;
  score: number;
}

/**
 * Yearly ITA assessment scores for the admin dashboard trend chart — oldest
 * year first (ascending), so the chart reads left-to-right over time. Uses
 * `archive_reports` (per-fiscal-year published assessment results); DB-first
 * with the mock dataset as demo fallback.
 */
export async function getItaScoreTrend(): Promise<ItaScoreTrendPoint[]> {
  const reports = await getArchiveReports();
  return reports
    .map((report) => ({ year: report.fiscalYear, score: report.score }))
    .sort((a, b) => a.year - b.year);
}

export async function getEServices(): Promise<EService[]> {
  if (process.env.DATABASE_URL) {
    const rows = await queryOr(() => queryEServices(), []);
    if (rows.length > 0) return rows;
  }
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

/* ==========================================================================
   Basic E-Services (แนวทางที่ 1 — on-site submissions, docs/eservices/
   build_in.md). DB-first with demo fallback via `mockBasicEServices`.
   ========================================================================== */

/**
 * All active basic e-services (the on-site application catalog). DB-first;
 * in demo mode falls back to the bundled mock services. Sorted by
 * `sortOrder`, then `id`.
 */
export async function getBasicEServices(): Promise<BasicEServiceRow[]> {
  if (process.env.DATABASE_URL) {
    const rows = await queryOr(() => queryBasicEServices(), []);
    if (rows.length > 0) return rows;
  }
  if (IS_DEMO_MODE) return mockBasicEServices;
  return [];
}

/** One basic e-service by its `serviceCode` (e.g. "SERV-COMPLAINT"). */
export async function getBasicEServiceByCode(
  serviceCode: string,
): Promise<BasicEServiceRow | undefined> {
  const services = await getBasicEServices();
  return services.find((service) => service.serviceCode === serviceCode);
}

/**
 * All basic-e-service submissions for the admin review page, newest first,
 * with the owning service (title / serviceCode) attached. DB-only — the
 * admin manages the real tables, so there is no demo fallback.
 */
export type BasicSubmissionEmailRecord = {
  to: string;
  status: "approved" | "rejected";
  deliveryStatus: "sent" | "skipped" | "failed";
  subject: string;
  sentAt: Date;
  /** Rendered message body — re-generated from the stored inputs. */
  html: string;
};

/** A LINE OA push recorded on a submission (`LINE_SENT` audit entries). */
export type BasicSubmissionLineRecord = {
  to: string;
  status: "approved" | "rejected";
  deliveryStatus: "sent" | "skipped" | "failed";
  sentAt: Date;
  /** Message text — re-generated from the stored inputs. */
  text: string;
};

/**
 * All basic-e-service submissions for the admin review page, newest first,
 * with the owning service (title / serviceCode), approval steps, and the
 * notification emails sent to each applicant (`EMAIL_SENT` audit entries,
 * with the message re-rendered for preview). DB-only — the admin manages the
 * real tables, so there is no demo fallback.
 */
export async function getBasicEServiceSubmissionsForAdmin(): Promise<
  Array<{
    submission: BasicEServiceSubmissionRow;
    service: BasicEServiceRow | null;
    steps: BasicEServiceApprovalStepRow[];
    emails: BasicSubmissionEmailRecord[];
    lines: BasicSubmissionLineRecord[];
  }>
> {
  if (!process.env.DATABASE_URL) return [];

  try {
  const [
    {
      basicEServices,
      basicEServiceSubmissions,
      basicEServiceApprovalSteps,
      basicEServiceAuditLogs,
    },
    { getDb },
    { and, desc, eq, inArray },
    mailTemplates,
  ] = await Promise.all([
    import("@/db/schema/e-service-basic"),
    import("@/db"),
    import("drizzle-orm"),
    import("@/lib/mail-templates"),
  ]);
  const db = getDb();
  const submissions = await db
    .select()
    .from(basicEServiceSubmissions)
    .orderBy(desc(basicEServiceSubmissions.submittedAt));
  const serviceIds = [...new Set(submissions.map((row) => row.serviceId))];
  const submissionIds = submissions.map((row) => row.id);
  const [services, allSteps, emailLogs, lineLogs] = await Promise.all([
    serviceIds.length > 0
      ? db.select().from(basicEServices).where(inArray(basicEServices.id, serviceIds))
      : Promise.resolve([] as BasicEServiceRow[]),
    db
      .select()
      .from(basicEServiceApprovalSteps)
      .orderBy(
        basicEServiceApprovalSteps.submissionId,
        basicEServiceApprovalSteps.stepOrder,
      ),
    submissionIds.length > 0
      ? db
          .select()
          .from(basicEServiceAuditLogs)
          .where(
            and(
              inArray(basicEServiceAuditLogs.submissionId, submissionIds),
              eq(basicEServiceAuditLogs.action, "EMAIL_SENT"),
            ),
          )
          .orderBy(basicEServiceAuditLogs.createdAt)
      : Promise.resolve([] as BasicEServiceAuditLogRow[]),
    submissionIds.length > 0
      ? db
          .select()
          .from(basicEServiceAuditLogs)
          .where(
            and(
              inArray(basicEServiceAuditLogs.submissionId, submissionIds),
              eq(basicEServiceAuditLogs.action, "LINE_SENT"),
            ),
          )
          .orderBy(basicEServiceAuditLogs.createdAt)
      : Promise.resolve([] as BasicEServiceAuditLogRow[]),
  ]);

  const serviceById = new Map(services.map((row) => [row.id, row]));
  const lineLogsBySubmission = new Map<number, BasicEServiceAuditLogRow[]>();
  for (const log of lineLogs) {
    const list = lineLogsBySubmission.get(log.submissionId) ?? [];
    list.push(log);
    lineLogsBySubmission.set(log.submissionId, list);
  }
  const emailsBySubmission = new Map<number, BasicSubmissionEmailRecord[]>();
  for (const log of emailLogs) {
    const metadata = (log.metadata ?? {}) as Record<string, unknown>;
    const submission = submissions.find((row) => row.id === log.submissionId);
    const service = submission
      ? serviceById.get(submission.serviceId)
      : undefined;
    const status = metadata.status;
    const deliveryStatus = metadata.deliveryStatus;
    if (status !== "approved" && status !== "rejected") continue;
    if (deliveryStatus !== "sent" && deliveryStatus !== "skipped" && deliveryStatus !== "failed") {
      continue;
    }
    if (!submission || typeof metadata.to !== "string") continue;

    const message = mailTemplates.submissionStatusEmail({
      to: metadata.to,
      trackingCode: submission.trackingCode,
      serviceNameTh: service?.title.th ?? "e-Service",
      serviceNameEn: service?.title.en ?? "e-Service",
      status,
      adminResponse: submission.adminResponse,
      trackUrl: mailTemplates.submissionTrackUrl(submission.trackingCode),
    });

    const list = emailsBySubmission.get(log.submissionId) ?? [];
    list.push({
      to: metadata.to,
      status,
      deliveryStatus,
      subject: typeof metadata.subject === "string" ? metadata.subject : message.subject,
      sentAt: log.createdAt,
      html: message.html,
    });
    emailsBySubmission.set(log.submissionId, list);
  }

  return Promise.all(
    submissions.map(async (submission) => ({
      submission,
      service: serviceById.get(submission.serviceId) ?? null,
      steps: allSteps.filter((step) => step.submissionId === submission.id),
      emails: emailsBySubmission.get(submission.id) ?? [],
      lines: await buildSubmissionLines(
        submission,
        serviceById.get(submission.serviceId) ?? null,
        lineLogsBySubmission.get(submission.id) ?? [],
      ),
    })),
  );
  } catch (error) {
    console.error("[data-service] getBasicEServiceSubmissionsForAdmin failed:", error);
    return [];
  }
}

/**
 * Re-renders the LINE OA messages recorded on a submission from its
 * `LINE_SENT` audit entries, so the admin review screens can show the exact
 * text the applicant received on LINE.
 */
async function buildSubmissionLines(
  submission: BasicEServiceSubmissionRow,
  service: BasicEServiceRow | null,
  logs: BasicEServiceAuditLogRow[],
): Promise<BasicSubmissionLineRecord[]> {
  const { lineNotificationText } = await import("@/lib/line");
  const { submissionTrackUrl } = await import("@/lib/mail-templates");
  const records: BasicSubmissionLineRecord[] = [];
  for (const log of logs) {
    if (log.action !== "LINE_SENT") continue;
    const metadata = (log.metadata ?? {}) as Record<string, unknown>;
    const status = metadata.status;
    const deliveryStatus = metadata.deliveryStatus;
    if (status !== "approved" && status !== "rejected") continue;
    if (
      deliveryStatus !== "sent" &&
      deliveryStatus !== "skipped" &&
      deliveryStatus !== "failed"
    ) {
      continue;
    }
    if (typeof metadata.to !== "string") continue;
    records.push({
      to: metadata.to,
      status,
      deliveryStatus,
      sentAt: log.createdAt,
      text: lineNotificationText({
        trackingCode: submission.trackingCode,
        serviceNameTh: service?.title.th ?? "e-Service",
        serviceNameEn: service?.title.en ?? "e-Service",
        status,
        adminResponse: submission.adminResponse,
        trackUrl: submissionTrackUrl(submission.trackingCode),
      }),
    });
  }
  return records;
}

/**
 * Re-renders the notification emails recorded on a submission from its
 * `EMAIL_SENT` audit entries (the stored inputs + current template), so the
 * admin detail page can show exactly what the applicant received.
 */
async function buildSubmissionEmails(
  submission: BasicEServiceSubmissionRow,
  service: BasicEServiceRow | null,
  logs: BasicEServiceAuditLogRow[],
): Promise<BasicSubmissionEmailRecord[]> {
  const { submissionStatusEmail, submissionTrackUrl } = await import(
    "@/lib/mail-templates"
  );
  const records: BasicSubmissionEmailRecord[] = [];
  for (const log of logs) {
    if (log.action !== "EMAIL_SENT") continue;
    const metadata = (log.metadata ?? {}) as Record<string, unknown>;
    const status = metadata.status;
    const deliveryStatus = metadata.deliveryStatus;
    if (status !== "approved" && status !== "rejected") continue;
    if (
      deliveryStatus !== "sent" &&
      deliveryStatus !== "skipped" &&
      deliveryStatus !== "failed"
    ) {
      continue;
    }
    if (typeof metadata.to !== "string") continue;
    const message = submissionStatusEmail({
      to: metadata.to,
      trackingCode: submission.trackingCode,
      serviceNameTh: service?.title.th ?? "e-Service",
      serviceNameEn: service?.title.en ?? "e-Service",
      status,
      adminResponse: submission.adminResponse,
      trackUrl: submissionTrackUrl(submission.trackingCode),
    });
    records.push({
      to: metadata.to,
      status,
      deliveryStatus,
      subject: typeof metadata.subject === "string" ? metadata.subject : message.subject,
      sentAt: log.createdAt,
      html: message.html,
    });
  }
  return records;
}

/**
 * Full dossier of a single submission for the admin detail page
 * (`/admin/eservices/submissions/[id]`): the submission, its service, all
 * approval steps, the complete per-submission audit timeline, and the
 * re-rendered notification emails.
 */
export async function getBasicEServiceSubmissionById(
  id: number,
): Promise<{
  submission: BasicEServiceSubmissionRow;
  service: BasicEServiceRow | null;
  steps: BasicEServiceApprovalStepRow[];
  auditLogs: BasicEServiceAuditLogRow[];
  emails: BasicSubmissionEmailRecord[];
  lines: BasicSubmissionLineRecord[];
} | null> {
  if (!process.env.DATABASE_URL || !Number.isInteger(id) || id < 1) return null;

  const [
    {
      basicEServices,
      basicEServiceSubmissions,
      basicEServiceApprovalSteps,
      basicEServiceAuditLogs,
    },
    { getDb },
    { asc, eq },
  ] = await Promise.all([
    import("@/db/schema/e-service-basic"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const [submission] = await db
    .select()
    .from(basicEServiceSubmissions)
    .where(eq(basicEServiceSubmissions.id, id))
    .limit(1);
  if (!submission) return null;

  const [services, steps, auditLogs] = await Promise.all([
    db.select().from(basicEServices).where(eq(basicEServices.id, submission.serviceId)),
    db
      .select()
      .from(basicEServiceApprovalSteps)
      .where(eq(basicEServiceApprovalSteps.submissionId, submission.id))
      .orderBy(basicEServiceApprovalSteps.stepOrder),
    db
      .select()
      .from(basicEServiceAuditLogs)
      .where(eq(basicEServiceAuditLogs.submissionId, submission.id))
      .orderBy(asc(basicEServiceAuditLogs.createdAt)),
  ]);

  return {
    submission,
    service: services[0] ?? null,
    steps,
    auditLogs,
    emails: await buildSubmissionEmails(submission, services[0] ?? null, auditLogs),
    lines: await buildSubmissionLines(submission, services[0] ?? null, auditLogs),
  };
}

async function queryBasicEServices(): Promise<BasicEServiceRow[]> {
  const [{ basicEServices }, { getDb }, { asc }] = await Promise.all([
    import("@/db/schema/e-service-basic"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const rows = await db
    .select()
    .from(basicEServices)
    .orderBy(asc(basicEServices.sortOrder), asc(basicEServices.id));
  return rows.filter((row) => row.isActive);
}

/**
 * Display info (name + email) for the given user ids — used to resolve
 * approval-step signers in the admin review screens.
 */
export async function getUsersByIds(
  ids: string[],
): Promise<Array<{ id: string; name: string; email: string | null }>> {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return [];
  if (!process.env.DATABASE_URL) return [];
  try {
    const [{ users }, { getDb }, { inArray }] = await Promise.all([
      import("@/db/schema/auth-schema"),
      import("@/db"),
      import("drizzle-orm"),
    ]);
    return getDb()
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
      })
      .from(users)
      .where(inArray(users.id, unique));
  } catch (error) {
    console.error("getUsersByIds failed:", error);
    return [];
  }
}

/**
 * Queries the org's webconfig row from the `web_config` table. Lazy imports
 * the DB modules and is guarded by `DATABASE_URL`, so it never opens a
 * connection during the static build when the env var is unset.
 */
async function queryWebConfigRow(): Promise<WebConfig | undefined> {
  if (!process.env.DATABASE_URL) return undefined;

  const [{ webConfig }, { getDb }, { eq }] = await Promise.all([
    import("@/db/schema/settings"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const rows = await db
    .select()
    .from(webConfig)
    .where(eq(webConfig.id, WEB_CONFIG_ID))
    .limit(1);
  const row = rows[0];
  if (!row) return undefined;

  return {
    egpId: row.egpId,
    orgType: row.orgType,
    theme: row.theme,
    themeVersion: row.themeVersion,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    siteConfig: row.siteConfig,
  };
}

/* ==========================================================================
   Content-entity DB queries (production path)
   --------------------------------------------------------------------------
   Lazy DB queries for the content tables in `src/db/schema/content.ts`
   (`ita_documents`, `ita_indicators`, `posts`, `procurement_items`,
   `archive_reports`, `e_services`, `corporate_content`). Each is guarded by
   `DATABASE_URL` at the call site and maps rows back onto the domain types
   field-for-field (JSONB columns are `$type<…>()`'d, so a row already has
   the LocalizedText / array shapes; the `date` columns return `YYYY-MM-DD`
   strings and `numeric` scores come back as numbers). The accessors below
   are DB-first: when the table holds rows they win, otherwise the demo mock
   dataset is the fallback (empty DB → mock in demo mode / empty otherwise).
   ========================================================================== */

/** O-code → group band (NACC O1–O41), derived — not stored. */
function itaGroupFromCode(code: string): ItaGroup {
  const n = parseInt(code.replace(/\D/g, ""), 10);
  if (Number.isNaN(n)) return "basic";
  if (n >= 1 && n <= 9) return "basic";
  if (n >= 10 && n <= 17) return "procurement";
  if (n >= 18 && n <= 26) return "hr";
  return "integrity";
}

/** O-code → document category (policy/procurement/hr/budget), derived. */
function itaCategoryFromCode(code: string): ItaCategory {
  const n = parseInt(code.replace(/\D/g, ""), 10);
  if (Number.isNaN(n)) return "policy";
  if (n >= 10 && n <= 17) return "procurement";
  if (n >= 18 && n <= 26) return "hr";
  return "policy";
}

/** Human-readable file size label (e.g. "1.2 MB") from a byte count. */
function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${Math.round((bytes / (1024 * 1024)) * 10) / 10} MB`;
}

async function queryDocuments(): Promise<ItaDocument[]> {
  const [{ itaDocuments, itaYear }, { getDb }, { asc, eq }] = await Promise.all([
    import("@/db/schema/ita"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const rows = await db
    .select()
    .from(itaDocuments)
    .innerJoin(itaYear, eq(itaDocuments.itaYearId, itaYear.id))
    .orderBy(asc(itaYear.itaCode), asc(itaDocuments.sortOrder));
  return rows.map((row) => ({
    // The full `ita_documents` row (id, title, documentUrl, fileSize, …)
    // plus the owning year's code/year and the derived display fields.
    ...row.ita_documents,
    itaCode: row.ita_year.itaCode,
    year: row.ita_year.year,
    category: itaCategoryFromCode(row.ita_year.itaCode),
    fileSizeLabel: row.ita_documents.fileSize
      ? formatFileSize(row.ita_documents.fileSize)
      : "",
    publishDate: `${row.ita_year.year}-06-30`,
    downloadCount: 0,
  }));
}

async function queryIndicators(year?: number): Promise<ItaIndicator[]> {
  const [{ ita, itaYear }, { getDb }, { asc, desc, eq }] = await Promise.all([
    import("@/db/schema/ita"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const topics = await db.select().from(ita).orderBy(asc(ita.itaCode));
  // One row per (topic, year). Without `year` the stored progress columns
  // (group / status / score) come from the latest disclosure year; with
  // `?year=` they come from that exact fiscal year (topics without a record
  // for it fall back to the derived defaults).
  const base = db
    .select({
      itaCode: itaYear.itaCode,
      year: itaYear.year,
      group: itaYear.group,
      status: itaYear.status,
      score: itaYear.score,
    })
    .from(itaYear);
  const years = await (year !== undefined
    ? base.where(eq(itaYear.year, year)).orderBy(desc(itaYear.year))
    : base.orderBy(desc(itaYear.year)));
  const latestByCode = new Map<string, (typeof years)[number]>();
  for (const y of years) {
    if (year === undefined) {
      if (!latestByCode.has(y.itaCode)) latestByCode.set(y.itaCode, y);
    } else {
      // Same-year rows — last one wins (all equal, so any is fine).
      latestByCode.set(y.itaCode, y);
    }
  }
  return topics.map((topic) => {
    const latest = latestByCode.get(topic.itaCode);
    // The full `ita` row (itaCode, title) + dashboard fields: stored values
    // win, derived values fill in anything not persisted.
    return {
      ...topic,
      group: latest?.group ?? itaGroupFromCode(topic.itaCode),
      status: latest?.status ?? (latest ? "published" : "pending"),
      score: latest?.score ?? (latest ? 100 : 0),
    };
  });
}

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

/**
 * Published / total data-component counts per indicator code, derived from
 * the posts' `content.components` checklist. Used by the ITA dashboard to
 * show how many องค์ประกอบด้านข้อมูล of each indicator are actually published.
 *
 * Only components with a `published` status count as published; indicators
 * with no post / checklist at all are absent from the map, so their cards
 * show no count (an existing checklist with 0 published renders as "0/N").
 */
export async function getItaComponentProgress(): Promise<
  Record<string, { published: number; total: number }>
> {
  const posts = await getNews();
  const progress: Record<string, { published: number; total: number }> = {};
  for (const post of posts) {
    if (!post.itaId || !post.content?.components?.length) continue;
    const code = post.itaId.trim().toUpperCase();
    const components = post.content.components;
    const published = components.filter(
      (component) => component.status === "published",
    ).length;
    const current = progress[code] ?? { published: 0, total: 0 };
    progress[code] = {
      published: current.published + published,
      total: current.total + components.length,
    };
  }
  return progress;
}

/**
 * The post linked to an ITA indicator code (`posts.ita_id`), if any — the
 * Tiptap body composed in the `/ita/[itaId]` editor for that indicator.
 */
export async function getPostByItaId(
  itaId: string,
): Promise<NewsItem | undefined> {
  const normalized = itaId.trim().toUpperCase();
  if (process.env.DATABASE_URL) {
    const rows = await queryOr(() => queryPostByItaId(normalized), []);
    if (rows.length > 0) return rows[0];
  }
  if (IS_DEMO_MODE) {
    return mockNews.find((item) => item.itaId === normalized);
  }
  return undefined;
}

/**
 * Upsert the Tiptap body for an ITA indicator onto its linked post
 * (`posts.ita_id`). With `DATABASE_URL` the post row is created (deriving the
 * display fields from the document) or updated in place; without one the
 * editor surfaces the error — same contract as `publishSiteConfig`.
 */
export async function publishItaPost(input: {
  itaId: string;
  document: ItaDocument;
  content: NewsItem["content"];
}): Promise<void> {
  if (!process.env.DATABASE_URL) {
    throw new Error("No DATABASE_URL configured — cannot save the post");
  }
  const [{ posts }, { getDb }, { eq }] = await Promise.all([
    import("@/db/schema/content"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const itaId = input.itaId.trim().toUpperCase();
  const base = {
    itaId,
    title: input.document.title,
    excerpt: input.document.title,
    body: input.document.title,
    category: {
      th: input.document.category,
      en: input.document.category,
    } as const,
    publishDate: input.document.publishDate,
    content: input.content,
  };
  const existing = await db
    .select({ id: posts.id })
    .from(posts)
    .where(eq(posts.itaId, itaId))
    .limit(1);
  if (existing.length > 0) {
    await db
      .update(posts)
      .set({ content: input.content })
      .where(eq(posts.itaId, itaId));
  } else {
    await db.insert(posts).values({
      id: `post-${itaId.toLowerCase()}`,
      ...base,
    });
  }
}

/** DB query for the post linked to an indicator code. */
async function queryPostByItaId(itaId: string): Promise<NewsItem[]> {
  const [{ posts }, { getDb }, { eq }] = await Promise.all([
    import("@/db/schema/content"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const rows = await db
    .select()
    .from(posts)
    .where(eq(posts.itaId, itaId))
    .limit(1);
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

async function queryProcurementItems(): Promise<ProcurementItem[]> {
  const [{ procurementItems }, { getDb }, { desc }] = await Promise.all([
    import("@/db/schema/content"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const rows = await db
    .select()
    .from(procurementItems)
    .orderBy(desc(procurementItems.publishDate));
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    refNo: row.refNo,
    method: row.method,
    department: row.department,
    budget: row.budget,
    description: row.description,
    publishDate: row.publishDate,
    deadline: row.deadline ?? undefined,
    fileUrl: row.fileUrl,
    fileSize: row.fileSize,
  }));
}

async function queryArchiveReports(): Promise<ArchiveReport[]> {
  const [{ archiveReports }, { getDb }, { desc }] = await Promise.all([
    import("@/db/schema/content"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const rows = await db
    .select()
    .from(archiveReports)
    .orderBy(desc(archiveReports.fiscalYear));
  return rows.map((row) => ({
    id: row.id,
    fiscalYear: row.fiscalYear,
    title: row.title,
    fileUrl: row.fileUrl,
    fileSize: row.fileSize,
    publishDate: row.publishDate,
    score: row.score,
  }));
}

/**
 * All e-services for the admin editor — **including inactive rows** (the
 * public `getEServices()` filters `is_active = true` per e-services.md §2).
 * DB-only: the admin manages the real table, so there is no mock fallback.
 */
export async function getEServicesForAdmin(): Promise<EService[]> {
  if (!process.env.DATABASE_URL) return [];

  const [{ eServices }, { getDb }, { asc }] = await Promise.all([
    import("@/db/schema/content"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const rows = await queryOr(
    () =>
      db
        .select()
        .from(eServices)
        .orderBy(asc(eServices.sortOrder), asc(eServices.id)),
    [],
  );
  return rows.map(mapEServiceRow);
}

/**
 * E-service usage statistics (ITA/OIT §3.4) — per-service monthly counters
 * recorded by `POST /api/eservices/[slug]/track` and stored in
 * `e_service_stats`, **separate from website visit statistics** (the ITA
 * caution explicitly forbids substituting web-visit stats). Returns every
 * service (inactive rows included, so history stays visible) plus the raw
 * monthly rows and the distinct years present (current year always first).
 */
export type EServiceUsageStatRow = {
  serviceId: string;
  year: number;
  month: number;
  clickCount: number;
  manualCount: number;
};

export type EServiceUsageStats = {
  services: EService[];
  rows: EServiceUsageStatRow[];
  years: number[];
};

export async function getEServiceUsageStats(): Promise<EServiceUsageStats> {
  if (!process.env.DATABASE_URL) return { services: [], rows: [], years: [] };

  const [{ eServices, eServiceStats }, { getDb }, { asc, desc }] = await Promise.all([
    import("@/db/schema/content"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const [services, rows] = await Promise.all([
    db
      .select()
      .from(eServices)
      .orderBy(asc(eServices.sortOrder), asc(eServices.id)),
    db
      .select()
      .from(eServiceStats)
      .orderBy(desc(eServiceStats.year), asc(eServiceStats.month)),
  ]);

  const currentYear = new Date().getFullYear();
  const years = [
    ...new Set([currentYear, ...rows.map((row) => row.year)]),
  ].sort((a, b) => b - a);

  return {
    services: services.map(mapEServiceRow),
    rows: rows.map((row) => ({
      serviceId: row.serviceId,
      year: row.year,
      month: row.month,
      clickCount: row.clickCount,
      manualCount: row.manualCount,
    })),
    years,
  };
}

/** One e-service by slug for the admin editor (inactive rows included). */
export async function getEServiceBySlugForAdmin(
  slug: string,
): Promise<EService | undefined> {
  if (!process.env.DATABASE_URL) return undefined;

  const [{ eServices }, { getDb }, { eq }] = await Promise.all([
    import("@/db/schema/content"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const [row] = await db
    .select()
    .from(eServices)
    .where(eq(eServices.slug, slug))
    .limit(1);
  return row ? mapEServiceRow(row) : undefined;
}

/** Map an `e_services` row onto the public `EService` domain shape. */
function mapEServiceRow(row: EServiceRow): EService {
  return {
    id: row.id,
    slug: row.slug,
    code: row.code ?? undefined,
    icon: row.icon ?? undefined,
    serviceUrl: row.serviceUrl,
    manualUrl: row.manualUrl ?? undefined,
    manualDetail: row.manualDetail ?? undefined,
    isActive: row.isActive,
    sortOrder: row.sortOrder,
    title: row.title,
    shortDesc: row.shortDesc,
    description: row.description,
    category: row.category,
    status: row.status,
    audience: row.audience,
    fees: row.fees,
    processingTime: row.processingTime,
    prerequisites: row.prerequisites,
    steps: row.steps,
    documents: row.documents,
    thaId: row.thaId,
  };
}

async function queryEServices(): Promise<EService[]> {
  const [{ eServices }, { getDb }, { asc }] = await Promise.all([
    import("@/db/schema/content"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const rows = await db
    .select()
    .from(eServices)
    .orderBy(asc(eServices.sortOrder), asc(eServices.id));
  return rows
    // `is_active` hides a service from the public listing without deleting
    // the row (e-services.md §2).
    .filter((row) => row.isActive)
    .map(mapEServiceRow);
}

async function queryCorporateContent(): Promise<CorporateContent | undefined> {
  const [{ corporateContent }, { getDb }] = await Promise.all([
    import("@/db/schema/content"),
    import("@/db"),
  ]);
  const db = getDb();
  const rows = await db.select().from(corporateContent).limit(1);
  return rows[0]?.content;
}

/** Demo-mode webconfig derived from the editor-saved override file (fallback) or `mockTheme`. */
function demoWebConfig(): WebConfig {
  const theme = readThemeOverride() ?? mockTheme;
  return {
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
 * Request-scoped lookup of the single `web_settings` row. Memoized with
 * React `cache()` so a page + its layout/header/footer share one query per
 * request; each request still reads fresh data (no cross-request store, so
 * admin edits via `publishSiteConfig` / the `/api/web-settings` PUT appear
 * immediately without tag invalidation).
 */
const getCachedWebSettingsRow = cache(
  async (): Promise<import("@/db/schema/web-settings").WebSettingsRow | undefined> => {
    if (!process.env.DATABASE_URL) return undefined;
    const [{ getDb }, { webSettings }] = await Promise.all([
      import("@/db"),
      import("@/db/schema/web-settings"),
    ]);
    return queryOr(async () => {
      const db = getDb();
      const rows = await db.select().from(webSettings).limit(1);
      return rows[0];
    }, undefined);
  },
);

/**
 * The effective site configuration for the org: `DEFAULT_SITE_CONFIG` with
 * the webconfig row's `site_config` overrides applied (admin-editable).
 * Identity fields (org name, contact email/phone, social links) are then
 * overlaid from the `web_settings` row when seeded — **`web_settings` is the
 * single source of truth for identity**, `web_config` keeps the structural
 * config (siteUrl, address, hours, external links, map) plus the theme. With
 * no DB, an unseeded row or in demo mode this returns the code defaults.
 */
export async function getSiteConfig(): Promise<SiteConfig> {
  const config = await getWebConfig();
  const base = mergeSiteConfig(config?.siteConfig ?? null);

  const row = await getCachedWebSettingsRow();
  if (!row) return base;

  return {
    ...base,
    orgName: row.siteName,
    contact: {
      ...base.contact,
      email: row.contactEmail ?? base.contact.email,
      phone: row.contactPhone ?? base.contact.phone,
    },
    social: {
      facebook: { url: row.socialLinks?.facebook ?? base.social.facebook.url },
      line: { url: row.socialLinks?.line ?? base.social.line.url },
      youtube: { url: row.socialLinks?.youtube ?? base.social.youtube.url },
      x: { url: row.socialLinks?.twitter ?? base.social.x.url },
    },
  };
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
  const [{ webConfig }, { getDb }, { eq }] = await Promise.all([
    import("@/db/schema/settings"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const updated = await db
    .update(webConfig)
    .set({ siteConfig })
    .where(eq(webConfig.id, WEB_CONFIG_ID))
    .returning({ id: webConfig.id });
  if (updated.length === 0) {
    throw new Error("webconfig row not found — run `npm run db:seed` first");
  }

  // Keep the `web_settings` identity row (single source of truth for org
  // name / contact / social) in sync with the admin site-settings editor.
  const [{ webSettings }] = await Promise.all([import("@/db/schema/web-settings")]);
  const identity = {
    siteName: siteConfig.orgName,
    contactEmail: siteConfig.contact.email,
    contactPhone: siteConfig.contact.phone,
    socialLinks: {
      facebook: siteConfig.social.facebook.url,
      youtube: siteConfig.social.youtube.url,
      line: siteConfig.social.line.url,
      twitter: siteConfig.social.x.url,
    },
  };
  const rows = await db.select({ id: webSettings.id }).from(webSettings).limit(1);
  if (rows.length > 0) {
    await db
      .update(webSettings)
      .set({ ...identity, updatedAt: new Date() })
      .where(eq(webSettings.id, rows[0].id));
  } else {
    await db.insert(webSettings).values({ ...identity, isMaintenanceMode: false });
  }
  // No cross-request store to invalidate — `getCachedWebSettingsRow` is a
  // request-scoped React `cache()`, so this write is visible immediately.
}

/**
 * Whether the site is in maintenance mode. Reads the `web_settings`
 * `is_maintenance_mode` column; returns `false` when no DB is available.
 * Request-scoped via `getCachedWebSettingsRow` so the layout and middleware
 * share one query per request.
 */
export async function isMaintenanceMode(): Promise<boolean> {
  const row = await getCachedWebSettingsRow();
  return row?.isMaintenanceMode ?? false;
}

/**
 * The organization's web configuration ("webconfig") row. With `DATABASE_URL`
 * set the DB is the source of truth (an empty table falls back to the demo
 * dataset); without one, demo mode derives the row from the saved override
 * file / `mockTheme`, and production returns undefined.
 */
export async function getWebConfig(): Promise<WebConfig | undefined> {
  if (process.env.DATABASE_URL) {
    const row = await queryOr(() => queryWebConfigRow(), undefined);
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
    const config = await queryOr(() => queryWebConfigRow(), undefined);
    if (config?.theme) return config.theme;
  }
  if (IS_DEMO_MODE) return readThemeOverride() ?? mockTheme;
  return undefined;
}

/**
 * The active `theme_settings` row's config (refactorCode/theme-settings.md) —
 * the DB-switchable theme layer. Reads the row with `is_active = true`;
 * `undefined` means no theme is activated there and the `web_config` theme
 * (or demo override) applies. The root layout renders this config's CSS
 * variables via `themeSettingsToCss` (see `src/lib/theme-engine.ts`), so
 * switching `is_active` in the DB re-themes the whole site.
 */
export async function getActiveThemeSettings(): Promise<
  ThemeSettingsConfig | undefined
> {
  if (!process.env.DATABASE_URL) return undefined;

  return queryOr(async () => {
    const [{ themeSettings }, { getDb }, { desc, eq }] = await Promise.all([
      import("@/db/schema/theme-settings"),
      import("@/db"),
      import("drizzle-orm"),
    ]);
    const db = getDb();
    const rows = await db
      .select()
      .from(themeSettings)
      .where(eq(themeSettings.isActive, true))
      .orderBy(desc(themeSettings.id))
      .limit(1);
    return rows[0]?.config;
  }, undefined);
}

/** A `theme_settings` row with its config parsed for admin UI use. */
export type ThemeSettingsListItem = {
  id: number;
  themeKey: string;
  isActive: boolean;
  config: ThemeSettingsConfig;
};

/**
 * All `theme_settings` rows (theme key, active flag and full config) for the
 * admin theme table — used to run the WCAG contrast check across every theme
 * without opening each one individually.
 */
export async function getThemeSettingsList(): Promise<ThemeSettingsListItem[]> {
  if (!process.env.DATABASE_URL) return [];

  const [{ themeSettings }, { getDb }, { asc }] = await Promise.all([
    import("@/db/schema/theme-settings"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const rows = await db
    .select({
      id: themeSettings.id,
      themeKey: themeSettings.themeKey,
      isActive: themeSettings.isActive,
      config: themeSettings.config,
    })
    .from(themeSettings)
    .orderBy(asc(themeSettings.id));
  return rows;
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

  const [{ webConfig }, { getDb }, { sql }] = await Promise.all([
    import("@/db/schema/settings"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  await db
    .insert(webConfig)
    .values({
      id: WEB_CONFIG_ID,
      egpId: SITE_CONFIG.egpId,
      orgType: next.orgType,
      theme: next,
      themeVersion: version,
      publishedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: webConfig.id,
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
  // Bundled, WCAG-AA-validated presets are available in every mode — admins
  // can also import/export community themes (tweakcn.com/community) from the
  // theme editor, which runs regardless of DEMO_MODE.
  return mockThemePresets;
}

/**
 * Corporate homepage section content (Theme Engine Phase 4 — features /
 * testimonials / pricing). Sections render nothing when a list is empty, so
 * an empty result degrades gracefully in production before the query lands.
 */
export async function getCorporateContent(): Promise<CorporateContent> {
  if (process.env.DATABASE_URL) {
    const content = await queryOr(() => queryCorporateContent(), undefined);
    if (content) return content;
  }
  if (IS_DEMO_MODE) return mockCorporateContent;
  return { features: [], testimonials: [], pricing: [] };
}

/* ==========================================================================
   ITA year / document admin (refactorCode/schema.md §3 — ita_year,
   ita_documents)
   ========================================================================== */

/**
 * One disclosure year record + its attachments — the admin editor's load
 * shape (the drizzle `ita_year` row plus its `ita_documents` rows).
 */
export type ItaYearAdminRecord = ItaYearRow & {
  documents: ItaDocumentRow[];
};

/** One indicator's disclosure years for the admin list — grouped by code. */
export interface ItaYearAdminGroup {
  itaCode: string;
  topicTitle: LocalizedText;
  years: Array<{
    id: number;
    year: number;
    title: LocalizedText;
    documentCount: number;
    updatedAt: Date;
  }>;
}

/**
 * All ITA topics with their disclosure-year records (admin `/admin/ita-years`
 * list). Grouped by indicator code; years newest-first. DB-only — the admin
 * editor manages the real tables, so there is no demo fallback.
 */
export async function getItaYearsForAdmin(): Promise<ItaYearAdminGroup[]> {
  if (!process.env.DATABASE_URL) return [];

  const [{ ita, itaYear, itaDocuments }, { getDb }, { asc, desc, sql }] =
    await Promise.all([
      import("@/db/schema/ita"),
      import("@/db"),
      import("drizzle-orm"),
    ]);
  const db = getDb();
  const [topics, years, docCounts] = await Promise.all([
    db.select().from(ita).orderBy(asc(ita.itaCode)),
    db.select().from(itaYear).orderBy(desc(itaYear.year)),
    db
      .select({
        itaYearId: itaDocuments.itaYearId,
        count: sql<number>`count(*)::int`,
      })
      .from(itaDocuments)
      .groupBy(itaDocuments.itaYearId),
  ]);
  const countByYearId = new Map(
    docCounts.map((row) => [row.itaYearId, row.count]),
  );
  return topics.map((topic) => ({
    itaCode: topic.itaCode,
    topicTitle: topic.title,
    years: years
      .filter((yearRow) => yearRow.itaCode === topic.itaCode)
      .map((yearRow) => ({
        id: yearRow.id,
        year: yearRow.year,
        title: yearRow.title,
        documentCount: countByYearId.get(yearRow.id) ?? 0,
        updatedAt: yearRow.updatedAt,
      })),
  }));
}

/**
 * One disclosure year record + its attachment rows (admin editor load).
 * Returns `undefined` when the (code, year) pair has no row.
 */
export async function getItaYearAdminRecord(
  itaCode: string,
  year: number,
): Promise<ItaYearAdminRecord | undefined> {
  if (!process.env.DATABASE_URL) return undefined;

  const [{ itaYear, itaDocuments }, { getDb }, { and, asc, eq }] =
    await Promise.all([
      import("@/db/schema/ita"),
      import("@/db"),
      import("drizzle-orm"),
    ]);
  const db = getDb();
  const [yearRow] = await db
    .select()
    .from(itaYear)
    .where(and(eq(itaYear.itaCode, itaCode), eq(itaYear.year, year)))
    .limit(1);
  if (!yearRow) return undefined;
  const documents = await db
    .select()
    .from(itaDocuments)
    .where(eq(itaDocuments.itaYearId, yearRow.id))
    .orderBy(asc(itaDocuments.sortOrder), asc(itaDocuments.id));
  return { ...yearRow, documents };
}

/** One indicator's score cell for one fiscal year (admin score history). */
export interface ItaScoreHistoryCell {
  score: number | null;
  status: ItaStatus | null;
}

/** One indicator row of the admin score history — cells keyed by year. */
export interface ItaScoreHistoryRow {
  itaCode: string;
  title: LocalizedText;
  /** Stored group when present, otherwise derived from the O-code. */
  group: ItaGroup;
  years: Record<number, ItaScoreHistoryCell>;
}

/** Admin `/admin/ita-score-history` — indicators × fiscal years, from `ita_year`. */
export interface ItaScoreHistory {
  rows: ItaScoreHistoryRow[];
  /** Distinct fiscal years present in `ita_year`, newest first. */
  years: number[];
}

/**
 * Per-indicator, per-year disclosure scores for the admin score-history page
 * (`/admin/ita-score-history`). Reads `ita` (all O1–O41 topics) + `ita_year`
 * (one disclosure record per code per year) and pivots them into a
 * indicators × years matrix. DB-only — the admin panel manages the real
 * tables, so there is no demo fallback.
 */
export async function getItaScoreHistory(): Promise<ItaScoreHistory> {
  if (!process.env.DATABASE_URL) return { rows: [], years: [] };

  const [{ ita, itaYear }, { getDb }, { asc }] = await Promise.all([
    import("@/db/schema/ita"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const [topics, yearRows] = await Promise.all([
    db.select().from(ita).orderBy(asc(ita.itaCode)),
    db.select().from(itaYear),
  ]);

  const years = [...new Set(yearRows.map((row) => row.year))].sort(
    (a, b) => b - a,
  );
  const rows: ItaScoreHistoryRow[] = topics.map((topic) => {
    const cells: Record<number, ItaScoreHistoryCell> = {};
    let storedGroup: ItaGroup | undefined;
    for (const year of years) {
      cells[year] = { score: null, status: null };
    }
    for (const yearRow of yearRows) {
      if (yearRow.itaCode !== topic.itaCode) continue;
      cells[yearRow.year] = {
        score: yearRow.score ?? null,
        status: yearRow.status ?? null,
      };
      if (!storedGroup && yearRow.group) storedGroup = yearRow.group;
    }
    return {
      itaCode: topic.itaCode,
      title: topic.title,
      group: storedGroup ?? itaGroupFromCode(topic.itaCode),
      years: cells,
    };
  });
  return { rows, years };
}

/** One attached disclosure document under an indicator's year row. */
export interface ItaYearEvaluationDocument {
  title: LocalizedText;
  documentType: "upload" | "external_url";
  documentUrl: string;
  fileType: string | null;
  fileSize: number | null;
  sortOrder: number;
}

/** One indicator's row in the per-year evaluation page. */
export interface ItaYearEvaluationIndicator {
  itaCode: string;
  title: LocalizedText;
  group: ItaGroup;
  score: number | null;
  status: ItaStatus | null;
  /** Link to the org's internal page/system for this disclosure (optional). */
  internalUrl: string | null;
  /** Link to an external system/source for this disclosure (optional). */
  externalUrl: string | null;
  /** Attached disclosure documents for this (indicator, year) pair. */
  documents: ItaYearEvaluationDocument[];
}

/** Per-year ITA evaluation page payload (`/ita/evaluation/[year]`). */
export interface ItaYearEvaluation {
  /** The requested fiscal year. */
  year: number;
  /** All fiscal years present in `ita_year`, newest first (navigation). */
  years: number[];
  /** Indicators O1–O41 with their per-year disclosure data. */
  indicators: ItaYearEvaluationIndicator[];
  summary: {
    /** Mean score of indicators that have a score (null when none). */
    averageScore: number | null;
    /** Number of indicators with a stored score. */
    scoredCount: number;
    /** Number of indicators that have at least one attached document. */
    withDocuments: number;
    total: number;
  };
}

/**
 * Per-year ITA review payload — every indicator (O1–O41) with its disclosure
 * row for one fiscal year plus the full year list, so the page can render
 * the year navigation (`ita_navigation`), a summary card and the grouped
 * indicator table for external assessment / review.
 */
export async function getItaYearEvaluation(
  year: number,
): Promise<ItaYearEvaluation | undefined> {
  if (process.env.DATABASE_URL) {
  try {
  const [{ ita, itaYear, itaDocuments }, { getDb }, { asc, eq }] =
    await Promise.all([
      import("@/db/schema/ita"),
      import("@/db"),
      import("drizzle-orm"),
    ]);
  const db = getDb();

  const [topics, yearRows, docRows] = await Promise.all([
    db.select().from(ita).orderBy(asc(ita.itaCode)),
    db.select().from(itaYear).where(eq(itaYear.year, year)),
    db
      .select({
        itaYearId: itaDocuments.itaYearId,
        title: itaDocuments.title,
        documentType: itaDocuments.documentType,
        documentUrl: itaDocuments.documentUrl,
        fileType: itaDocuments.fileType,
        fileSize: itaDocuments.fileSize,
        sortOrder: itaDocuments.sortOrder,
      })
      .from(itaDocuments)
      .orderBy(asc(itaDocuments.sortOrder), asc(itaDocuments.id)),
  ]);

  const docsByYearId = new Map<number, ItaYearEvaluationDocument[]>();
  for (const doc of docRows) {
    const list = docsByYearId.get(doc.itaYearId) ?? [];
    list.push({
      title: doc.title,
      documentType: doc.documentType,
      documentUrl: doc.documentUrl,
      fileType: doc.fileType,
      fileSize: doc.fileSize,
      sortOrder: doc.sortOrder,
    });
    docsByYearId.set(doc.itaYearId, list);
  }

  const rowByCode = new Map(
    yearRows.map((row) => [row.itaCode, row]),
  );

  const indicators: ItaYearEvaluationIndicator[] = topics.map((topic) => {
    const row = rowByCode.get(topic.itaCode);
    return {
      itaCode: topic.itaCode,
      title: topic.title,
      group: row?.group ?? itaGroupFromCode(topic.itaCode),
      score: row?.score ?? null,
      status: row?.status ?? null,
      internalUrl: row?.internalUrl ?? null,
      externalUrl: row?.externalUrl ?? null,
      documents: row ? (docsByYearId.get(row.id) ?? []) : [],
    };
  });

  const allYears = await db
    .selectDistinct({ year: itaYear.year })
    .from(itaYear);
  const years = allYears
    .map((row) => row.year)
    .sort((a, b) => b - a);
  if (years.length === 0) return undefined;

  const scored = indicators.filter((item) => item.score !== null);
  const averageScore =
    scored.length > 0
      ? Math.round(
          (scored.reduce((sum, item) => sum + (item.score ?? 0), 0) /
            scored.length) *
            10,
        ) / 10
      : null;

  return {
    year,
    years,
    indicators,
    summary: {
      averageScore,
      scoredCount: scored.length,
      withDocuments: indicators.filter((item) => item.documents.length > 0)
        .length,
      total: indicators.length,
    },
  };
  } catch (error) {
    console.error("[data-service] getItaYearEvaluation failed:", error);
    // Fall through to the demo dataset below (empty DB / unreachable
    // server in demo mode).
  }
  }

  // Demo dataset — same O1–O41 disclosure data the DB path returns, derived
  // from the bundled mocks so demo mode never 404s this public page.
  if (IS_DEMO_MODE) {
    const years = mockArchiveReports
      .map((report) => report.fiscalYear)
      .sort((a, b) => b - a);
    if (!years.includes(year)) return undefined;

    const indicators: ItaYearEvaluationIndicator[] = mockIndicators.map(
      (indicator) => {
        const documents: ItaYearEvaluationDocument[] = mockDocuments
          .filter(
            (doc) => doc.itaCode === indicator.itaCode && doc.year === year,
          )
          .map((doc) => ({
            title: doc.title,
            documentType: doc.documentType,
            documentUrl: doc.documentUrl,
            fileType: doc.fileType,
            fileSize: doc.fileSize,
            sortOrder: doc.sortOrder,
          }));
        return {
          itaCode: indicator.itaCode,
          title: indicator.title,
          group: indicator.group,
          score: indicator.score ?? null,
          status: indicator.status,
          internalUrl: null,
          externalUrl: null,
          documents,
        };
      },
    );

    const scored = indicators.filter((item) => item.score !== null);
    return {
      year,
      years,
      indicators,
      summary: {
        averageScore:
          scored.length > 0
            ? Math.round(
                (scored.reduce((sum, item) => sum + (item.score ?? 0), 0) /
                  scored.length) *
                  10,
              ) / 10
            : null,
        scoredCount: scored.length,
        withDocuments: indicators.filter((item) => item.documents.length > 0)
          .length,
        total: indicators.length,
      },
    };
  }

  return undefined;
}

/** Related links of an indicator's most recent `ita_year` disclosure. */
export interface ItaYearLinks {
  /** Fiscal year of the disclosure carrying these links. */
  year: number;
  /** Link to the org's internal page/system for this disclosure (optional). */
  internalUrl: string | null;
  /** Link to an external system/source for this disclosure (optional). */
  externalUrl: string | null;
}

/**
 * Latest disclosure links for one indicator code (`/ita/[code]` sidebar) —
 * the most recent `ita_year` row's internal/external URLs, so the public
 * detail page shows the same source links as the per-year evaluation page.
 */
export async function getItaYearLinks(
  itaCode: string,
): Promise<ItaYearLinks | undefined> {
  if (!process.env.DATABASE_URL) return undefined;

  const [{ itaYear }, { getDb }, { desc, eq }] = await Promise.all([
    import("@/db/schema/ita"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const [row] = await db
    .select({
      year: itaYear.year,
      internalUrl: itaYear.internalUrl,
      externalUrl: itaYear.externalUrl,
    })
    .from(itaYear)
    .where(eq(itaYear.itaCode, itaCode))
    .orderBy(desc(itaYear.year))
    .limit(1);
  return row;
}

/* ==========================================================================
   Admin audit logs (sys_audit_logs — DB-only)
   ========================================================================== */

/** Filters for the admin audit-log page (URL search params). */
export interface AuditLogFilters {
  /** Exact `module` match (e.g. E_APPROVAL / ITA / DYNAMIC_PAGE). */
  module?: string;
  /** Exact `action` match (e.g. CREATE / UPDATE / APPROVE). */
  action?: string;
  /** Free-text search over actor user id + target entity id. */
  query?: string;
  /** Inclusive start date `YYYY-MM-DD`. */
  from?: string;
  /** Inclusive end date `YYYY-MM-DD`. */
  to?: string;
  page?: number;
  pageSize?: number;
}

/** One page of `sys_audit_logs` + the filter options for the admin page. */
export interface AuditLogPage {
  rows: SysAuditLogRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  /** Distinct modules present in the table (for the filter dropdown). */
  modules: string[];
  /** Distinct actions present in the table (for the filter dropdown). */
  actions: string[];
}

/**
 * Paginated, filterable `sys_audit_logs` for `/admin/audit-logs`. DB-only —
 * the admin panel reads the real compliance trail (no demo fallback).
 * Filters map 1:1 to the page's URL search params; rows are newest-first.
 */
export async function getAuditLogs(
  filters: AuditLogFilters = {},
): Promise<AuditLogPage> {
  const empty: AuditLogPage = {
    rows: [],
    total: 0,
    page: 1,
    pageSize: 25,
    totalPages: 0,
    modules: [],
    actions: [],
  };
  if (!process.env.DATABASE_URL) return empty;

  const [{ sysAuditLogs }, { getDb }, { and, count, desc, eq, gte, lte, sql }] =
    await Promise.all([
      import("@/db/schema/approval"),
      import("@/db"),
      import("drizzle-orm"),
    ]);
  const db = getDb();
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, filters.pageSize ?? 25));

  const conditions = [];
  if (filters.module) {
    conditions.push(eq(sysAuditLogs.module, filters.module));
  }
  if (filters.action) {
    conditions.push(eq(sysAuditLogs.action, filters.action));
  }
  if (filters.query) {
    const pattern = `%${filters.query}%`;
    conditions.push(
      sql`(${sysAuditLogs.actorUserId} ilike ${pattern} or ${sysAuditLogs.entityId} ilike ${pattern})`,
    );
  }
  if (filters.from) {
    conditions.push(
      gte(sysAuditLogs.createdAt, new Date(`${filters.from}T00:00:00`)),
    );
  }
  if (filters.to) {
    conditions.push(
      lte(sysAuditLogs.createdAt, new Date(`${filters.to}T23:59:59.999`)),
    );
  }
  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [totalRow, rows, distinct] = await Promise.all([
    db.select({ total: count() }).from(sysAuditLogs).where(where),
    db
      .select()
      .from(sysAuditLogs)
      .where(where)
      .orderBy(desc(sysAuditLogs.createdAt), desc(sysAuditLogs.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db
      .selectDistinct({
        module: sysAuditLogs.module,
        action: sysAuditLogs.action,
      })
      .from(sysAuditLogs),
  ]);
  const total = totalRow[0]?.total ?? 0;
  return {
    rows,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    modules: [...new Set(distinct.map((d) => d.module))].sort(),
    actions: [...new Set(distinct.map((d) => d.action))].sort(),
  };
}

/**
 * Every `sys_audit_logs` row matching the filters, newest first — the
 * unpaginated view used by the CSV export and the printable PDF report
 * (`/admin/audit-logs/export`). Capped at 50,000 rows so a huge trail can't
 * exhaust memory on export.
 */
export async function getAuditLogsExport(
  filters: Omit<AuditLogFilters, "page" | "pageSize"> = {},
): Promise<SysAuditLogRow[]> {
  if (!process.env.DATABASE_URL) return [];

  const [{ sysAuditLogs }, { getDb }, { and, desc, eq, gte, lte, sql }] =
    await Promise.all([
      import("@/db/schema/approval"),
      import("@/db"),
      import("drizzle-orm"),
    ]);
  const db = getDb();

  // Same filter mapping as `getAuditLogs` (module / action / free-text /
  // inclusive from–to range).
  const conditions = [];
  if (filters.module) {
    conditions.push(eq(sysAuditLogs.module, filters.module));
  }
  if (filters.action) {
    conditions.push(eq(sysAuditLogs.action, filters.action));
  }
  if (filters.query) {
    const pattern = `%${filters.query}%`;
    conditions.push(
      sql`(${sysAuditLogs.actorUserId} ilike ${pattern} or ${sysAuditLogs.entityId} ilike ${pattern})`,
    );
  }
  if (filters.from) {
    conditions.push(
      gte(sysAuditLogs.createdAt, new Date(`${filters.from}T00:00:00`)),
    );
  }
  if (filters.to) {
    conditions.push(
      lte(sysAuditLogs.createdAt, new Date(`${filters.to}T23:59:59.999`)),
    );
  }
  const where = conditions.length > 0 ? and(...conditions) : undefined;

  return db
    .select()
    .from(sysAuditLogs)
    .where(where)
    .orderBy(desc(sysAuditLogs.createdAt), desc(sysAuditLogs.id))
    .limit(50000);
}

/* ==========================================================================
   Admin dashboard (stats for /admin — DB-only)
   ========================================================================== */

/** Content counts for the admin dashboard. */
export interface AdminDashboardStats {
  pages: number;
  eservices: number;
  eservicesInactive: number;
  itaTopics: number;
  itaYears: number;
  itaPublished: number;
  itaPreparing: number;
  itaPending: number;
  itaAvgScore: number | null;
  themeSettings: number;
  themeSettingsActive: number;
  approvalDocuments: number;
  approvalPending: number;
  /** Latest `sys_audit_logs` rows (module/action/actor/timestamp). */
  recentAudits: Array<{
    id: number;
    module: string;
    action: string;
    actorUserId: string;
    createdAt: Date;
  }>;
}

/**
 * Aggregate stats for the admin dashboard landing page. DB-only (the admin
 * panel manages real tables — no demo fallback); returns zeroed values when
 * `DATABASE_URL` is absent so the page still renders.
 */
export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const empty: AdminDashboardStats = {
    pages: 0,
    eservices: 0,
    eservicesInactive: 0,
    itaTopics: 0,
    itaYears: 0,
    itaPublished: 0,
    itaPreparing: 0,
    itaPending: 0,
    itaAvgScore: null,
    themeSettings: 0,
    themeSettingsActive: 0,
    approvalDocuments: 0,
    approvalPending: 0,
    recentAudits: [],
  };
  if (!process.env.DATABASE_URL) return empty;

  const [{ pages, eServices, ita, itaYear, themeSettings, approvalDocuments, sysAuditLogs }, { getDb }, { sql }] =
    await Promise.all([
      import("@/db/schema"),
      import("@/db"),
      import("drizzle-orm"),
    ]);
  const db = getDb();

  const count = (table: AnyPgTable) =>
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(table)
      .then((r) => r[0]?.n ?? 0);

  const [pagesCount, eservicesCount, itaTopicsCount, itaYearsCount, themeCount, approvalCount] =
    await Promise.all([
      count(pages),
      count(eServices),
      count(ita),
      count(itaYear),
      count(themeSettings),
      count(approvalDocuments),
    ]);

  const [statusRows, avgRow, activeThemeRow, inactiveEservices, pendingApprovals, auditRows] =
    await Promise.all([
      db
        .select({ status: itaYear.status, n: sql<number>`count(*)::int` })
        .from(itaYear)
        .groupBy(itaYear.status),
      db
        .select({ avg: sql<number | null>`avg(score)::numeric(6,1)` })
        .from(itaYear)
        .then((r) => r[0] ?? null),
      db
        .select({ n: sql<number>`count(*)::int` })
        .from(themeSettings)
        .where(sql`${themeSettings.isActive} = true`)
        .then((r) => r[0]?.n ?? 0),
      db
        .select({ n: sql<number>`count(*)::int` })
        .from(eServices)
        .where(sql`${eServices.isActive} = false`)
        .then((r) => r[0]?.n ?? 0),
      db
        .select({ n: sql<number>`count(*)::int` })
        .from(approvalDocuments)
        .where(sql`${approvalDocuments.status} <> 'completed'`)
        .then((r) => r[0]?.n ?? 0),
      db
        .select({
          id: sysAuditLogs.id,
          module: sysAuditLogs.module,
          action: sysAuditLogs.action,
          actorUserId: sysAuditLogs.actorUserId,
          createdAt: sysAuditLogs.createdAt,
        })
        .from(sysAuditLogs)
        .orderBy(sql`${sysAuditLogs.createdAt} desc`)
        .limit(8),
    ]);

  const statusMap: Record<string, number> = {};
  for (const row of statusRows) {
    if (row.status) statusMap[row.status] = row.n;
  }

  return {
    pages: pagesCount,
    eservices: eservicesCount,
    eservicesInactive: inactiveEservices,
    itaTopics: itaTopicsCount,
    itaYears: itaYearsCount,
    itaPublished: statusMap["published"] ?? 0,
    itaPreparing: statusMap["preparing"] ?? 0,
    itaPending: statusMap["pending"] ?? 0,
    itaAvgScore: avgRow?.avg ?? null,
    themeSettings: themeCount,
    themeSettingsActive: activeThemeRow,
    approvalDocuments: approvalCount,
    approvalPending: pendingApprovals,
    recentAudits: auditRows,
  };
}

/* ==========================================================================
   ITA assessment API (GET /api/ita/[code] — ita_year + ita_documents)
   ========================================================================== */

/** One attachment row in the assessment payload (`ita_documents`). */
export interface ItaAssessmentDocument {
  id: number;
  title: LocalizedText;
  documentType: "upload" | "external_url";
  documentUrl: string;
  fileKey: string | null;
  fileSize: number | null;
  fileType: string | null;
  sortOrder: number;
}

/** One disclosure year in the assessment payload (`ita_year` + docs). */
export interface ItaAssessmentYear {
  year: number;
  title: LocalizedText;
  documentType: "upload" | "external_url";
  documentUrl: string;
  fileKey: string | null;
  group: ItaGroup | null;
  status: ItaStatus | null;
  score: number | null;
  documents: ItaAssessmentDocument[];
}

/**
 * The ITA / OIT assessment payload for one indicator code: the topic row
 * plus every disclosure year with its attachment rows — what the ITA/OIT
 * evaluators query via `GET /api/ita/[code]`. DB-first (rows win), mock
 * fallback in demo mode.
 */
export interface ItaAssessment {
  itaCode: string;
  title: LocalizedText;
  years: ItaAssessmentYear[];
}

/**
 * Build the assessment payload for one indicator code (normalized to the
 * canonical O-code). With `DATABASE_URL` the `ita` row is joined to its
 * `ita_year` records and their `ita_documents` attachments; without one, the
 * mock dataset supplies a single current-year disclosure per code. Returns
 * `undefined` for an unknown code.
 */
export async function getItaAssessmentByCode(
  code: string,
  year?: number,
): Promise<ItaAssessment | undefined> {
  const normalized = code.trim().toUpperCase();

  if (process.env.DATABASE_URL) {
    try {
    const [{ ita, itaYear, itaDocuments }, { getDb }, { asc, desc, eq }] =
      await Promise.all([
        import("@/db/schema/ita"),
        import("@/db"),
        import("drizzle-orm"),
      ]);
    const db = getDb();
    const [topic] = await db
      .select()
      .from(ita)
      .where(eq(ita.itaCode, normalized))
      .limit(1);
    if (!topic) return undefined;

    const years = await db
      .select()
      .from(itaYear)
      .where(eq(itaYear.itaCode, normalized))
      .orderBy(desc(itaYear.year));
    const docs = await db
      .select()
      .from(itaDocuments)
      .orderBy(asc(itaDocuments.sortOrder), asc(itaDocuments.id));
    const docsByYearId = new Map<number, ItaDocumentRow[]>();
    for (const doc of docs) {
      const list = docsByYearId.get(doc.itaYearId) ?? [];
      list.push(doc);
      docsByYearId.set(doc.itaYearId, list);
    }

    return {
      itaCode: topic.itaCode,
      title: topic.title,
      years: years
        // `?year=` filter — only that fiscal year's disclosure record.
        .filter((yearRow) => year === undefined || yearRow.year === year)
        .map((yearRow) => ({
          year: yearRow.year,
          title: yearRow.title,
          documentType: yearRow.documentType,
          documentUrl: yearRow.documentUrl,
          fileKey: yearRow.fileKey,
          group: yearRow.group ?? null,
          status: yearRow.status ?? null,
          score: yearRow.score ?? null,
          documents: (docsByYearId.get(yearRow.id) ?? []).map((doc) => ({
            id: doc.id,
            title: doc.title,
            documentType: doc.documentType,
            documentUrl: doc.documentUrl,
            fileKey: doc.fileKey,
            fileSize: doc.fileSize ?? null,
            fileType: doc.fileType ?? null,
            sortOrder: doc.sortOrder,
          })),
        })),
    };
    } catch (error) {
      console.error("[data-service] getItaAssessmentByCode failed:", error);
      return undefined;
    }
  }

  // Demo mode — one current-year disclosure per code from the mock dataset.
  const indicator = mockIndicators.find(
    (item) => item.itaCode === normalized,
  );
  if (!indicator) return undefined;
  // Mock fallback has a single current-year disclosure; `?year=` only matches
  // that year (any other value yields an empty `years` array).
  if (year !== undefined && year !== CURRENT_FISCAL_YEAR) {
    return { itaCode: indicator.itaCode, title: indicator.title, years: [] };
  }
  const doc = mockDocuments.find((item) => item.itaCode === normalized);
  const yearRecord: ItaAssessmentYear = {
    year: CURRENT_FISCAL_YEAR,
    title: indicator.title,
    documentType: "upload",
    documentUrl: doc?.documentUrl ?? "",
    fileKey: doc?.documentUrl ?? null,
    group: indicator.group,
    status: indicator.status,
    score: indicator.score,
    documents: doc
      ? [
          {
            id: doc.id,
            title: doc.title,
            documentType: "upload",
            documentUrl: doc.documentUrl,
            fileKey: doc.documentUrl,
            fileSize: doc.fileSize ?? null,
            fileType: null,
            sortOrder: 0,
          },
        ]
      : [],
  };
  return {
    itaCode: indicator.itaCode,
    title: indicator.title,
    years: [yearRecord],
  };
}

/** Current fiscal year (BE) used by the demo assessment fallback. */
const CURRENT_FISCAL_YEAR = 2569;

/**
 * All indicator codes with their latest-year progress — the `GET /api/ita`
 * index. DB-first; mock fallback in demo mode.
 */
export async function getItaAssessmentIndex(
  year?: number,
): Promise<
  Array<{
    itaCode: string;
    title: LocalizedText;
    group: ItaGroup | null;
    status: ItaStatus | null;
    score: number | null;
  }>
> {
  // `queryIndicators` orders lexically (O1, O10, O11, … O9); the assessment
  // manifest is most useful in numeric O1–O41 order, so sort here.
  const indicators =
    process.env.DATABASE_URL
      ? await queryOr(() => queryIndicators(year), [])
      : [];
  // Empty DB / unreachable server in demo mode → the mock manifest (only the
  // current fiscal year exists in the demo dataset, like the other getters).
  const resolved =
    indicators.length > 0
      ? indicators
      : IS_DEMO_MODE &&
          (year === undefined || year === CURRENT_FISCAL_YEAR)
        ? mockIndicators
        : [];
  const codeNumber = (code: string) =>
    Number.parseInt(code.replace(/\D/g, ""), 10) || 0;
  return [...resolved]
    .sort((a, b) => codeNumber(a.itaCode) - codeNumber(b.itaCode))
    .map((indicator) => ({
      itaCode: indicator.itaCode,
      title: indicator.title,
      group: indicator.group,
      status: indicator.status,
      score: indicator.score,
    }));
}

/* ==========================================================================
   Tiptap pages (refactorCode/tiptap.md — `pages` table)
   ========================================================================== */

/** All Tiptap pages (`pages` table) for the admin page editor listing, by slug. */
export async function getPages(): Promise<PagesRow[]> {
  if (!process.env.DATABASE_URL) return [];

  const [{ pages }, { getDb }, { asc }] = await Promise.all([
    import("@/db/schema/pages"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();    return queryOr(() => db.select().from(pages).orderBy(asc(pages.slug)), []);
}

/** All Craft.js dynamic pages (admin list — includes unpublished rows). */
export async function getDynamicPages(): Promise<
  import("@/db/schema/navigation").DynamicPageRow[]
> {
  if (!process.env.DATABASE_URL) return [];

  const [{ dynamicPages }, { getDb }, { asc }] = await Promise.all([
    import("@/db/schema/navigation"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();    return queryOr(() => db.select().from(dynamicPages).orderBy(asc(dynamicPages.slug)), []);
}

/** One selectable internal-URL option in the admin URL pickers. */
export interface InternalUrlOption {
  /** The internal path, e.g. `/about`. */
  value: string;
  /** Localized page title for display. */
  label: string;
  /** Option group — fixed routes, Tiptap pages or Craft.js dynamic pages. */
  group: "routes" | "pages" | "dynamic";
}

/** Fixed site routes offered at the top of the internal-URL picker. */
const FIXED_INTERNAL_ROUTES: Array<{
  value: string;
  label: { th: string; en: string };
}> = [
  { value: "/", label: { th: "หน้าแรก", en: "Home" } },
  { value: "/news", label: { th: "ข่าวสาร", en: "News" } },
  { value: "/eservices", label: { th: "บริการออนไลน์", en: "e-Services" } },
  { value: "/e-gp", label: { th: "จัดซื้อจัดจ้าง", en: "Procurement" } },
  { value: "/ita-portal", label: { th: "พอร์ทัล ITA", en: "ITA Portal" } },
  { value: "/ita", label: { th: "ตัวชี้วัด ITA", en: "ITA indicators" } },
  {
    value: "/ita/evaluation",
    label: { th: "ประเมิน ITA รายปี", en: "Yearly ITA evaluation" },
  },
  { value: "/ita-reports", label: { th: "รายงาน ITA", en: "ITA reports" } },
  { value: "/#contact", label: { th: "ติดต่อเรา", en: "Contact" } },
];

/**
 * Every internal URL an admin can link to — fixed site routes plus the
 * Tiptap (`pages`) and Craft.js (`dynamic_pages`) page slugs, localized for
 * the current admin language. Used by the searchable internal-URL picker in
 * the ITA year editor and navigation manager.
 */
export async function getInternalUrlOptions(
  lang: Locale,
): Promise<InternalUrlOption[]> {
  const routes: InternalUrlOption[] = FIXED_INTERNAL_ROUTES.map((route) => ({
    value: route.value,
    label: route.label[lang] ?? route.label.th,
    group: "routes" as const,
  }));

  if (!process.env.DATABASE_URL) return routes;

  const [{ pages }, { dynamicPages }, { getDb }, { asc }] =
    await Promise.all([
      import("@/db/schema/pages"),
      import("@/db/schema/navigation"),
      import("@/db"),
      import("drizzle-orm"),
    ]);
  const db = getDb();
  const [pageRows, dynamicRows] = await Promise.all([
    db.select().from(pages).orderBy(asc(pages.slug)),
    db.select().from(dynamicPages).orderBy(asc(dynamicPages.slug)),
  ]);

  const seen = new Set(routes.map((route) => route.value));
  const result = [...routes];
  const push = (value: string, title: LocalizedText, group: "pages" | "dynamic") => {
    if (seen.has(value)) return;
    seen.add(value);
    result.push({
      value,
      label: getLocalizedText(title, lang),
      group,
    });
  };
  for (const page of pageRows) push(`/${page.slug}`, page.title, "pages");
  for (const page of dynamicRows) push(`/${page.slug}`, page.title, "dynamic");
  return result;
}

/**
 * One Craft.js dynamic page by slug for the admin editor (no publish filter
 * — admins edit drafts too).
 */
export async function getDynamicPageForAdmin(
  slug: string,
): Promise<import("@/db/schema/navigation").DynamicPageRow | undefined> {
  if (!process.env.DATABASE_URL) return undefined;

  const [{ dynamicPages }, { getDb }, { eq }] = await Promise.all([
    import("@/db/schema/navigation"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const rows = await db
    .select()
    .from(dynamicPages)
    .where(eq(dynamicPages.slug, slug))
    .limit(1);
  return rows[0];
}

/** One Tiptap page by slug (admin editor load). */
export async function getPageBySlug(
  slug: string,
): Promise<PagesRow | undefined> {
  if (!process.env.DATABASE_URL) return undefined;

  return getPageBySlugCached(slug);
}

/** Cross-request Tiptap `pages` lookup — cached with the `pages` tag so
 *  `savePageContent` / `deletePage` refresh the public `[slug]` route. */
const getPageBySlugCached = (slug: string) =>
  unstable_cache(
    () =>
      queryOr(async () => {
        const [{ pages }, { getDb }, { eq }] = await Promise.all([
          import("@/db/schema/pages"),
          import("@/db"),
          import("drizzle-orm"),
        ]);
        const db = getDb();
        const rows = await db
          .select()
          .from(pages)
          .where(eq(pages.slug, slug))
          .limit(1);
        return rows[0];
      }, undefined),
    ["tiptap-page", slug],
    { tags: ["pages"], revalidate: 60 },
  )();

/* ==========================================================================
   Dynamic pages (refactorCode/schema.md §2 — dynamic_pages)
   ========================================================================== */

/** Public shape of a `dynamic_pages` row (Craft.js layout + block fallback). */
export interface DynamicPageContent {
  slug: string;
  title: LocalizedText;
  metaDescription?: LocalizedText;
  /** Serialized Craft.js node tree — fed to `PageRenderer`. */
  layoutNodes: Record<string, unknown>;
  /** Ordered `DynamicBlock[]` fallback for the layout. */
  contentBlocks: DynamicBlock[];
  isPublished: boolean;
}

/**
 * A single published dynamic page by slug (DB-first, mock fallback).
 * Returns `undefined` when the slug has no published page — the caller
 * decides the fallback (e.g. the ITA content-entry flow at `/[lang]/[slug]`).
 */
/** Cross-request `dynamic_pages` lookup — cached with the `pages` tag so
 *  page edits refresh the public `[slug]` route immediately. */
const queryDynamicPageBySlugCached = (slug: string) =>
  unstable_cache(
    () => queryOr(() => queryDynamicPageBySlug(slug), undefined),
    ["dynamic-page", slug],
    { tags: ["pages"], revalidate: 60 },
  )();

export async function getDynamicPageBySlug(
  slug: string,
): Promise<DynamicPageContent | undefined> {
  if (process.env.DATABASE_URL) {
    const page = await queryDynamicPageBySlugCached(slug);
    if (page) return page;
  }
  if (IS_DEMO_MODE) {
    const page = mockDynamicPages.find(
      (entry) => entry.slug === slug && entry.isPublished,
    );
    if (page) return page;
  }
  return undefined;
}

async function queryDynamicPageBySlug(
  slug: string,
): Promise<DynamicPageContent | undefined> {
  const [{ dynamicPages }, { getDb }, { eq }] = await Promise.all([
    import("@/db/schema/navigation"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const [row] = await db
    .select()
    .from(dynamicPages)
    .where(eq(dynamicPages.slug, slug))
    .limit(1);
  if (!row || !row.isPublished) return undefined;
  return {
    slug: row.slug,
    title: row.title,
    metaDescription: row.metaDescription ?? undefined,
    layoutNodes: row.layoutNodes,
    contentBlocks: row.contentBlocks,
    isPublished: row.isPublished,
  };
}

/**
 * Ensure a nav href carries the locale prefix. External URLs (http/https),
 * anchors (#) and the bare root (/) are left untouched; everything else
 * gets `/${lang}` prepended so Next.js can route to the correct `[lang]`
 * segment.
 */
function prefixLocale(href: string, lang: Locale): string {
  if (
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("#") ||
    href === "/"
  ) {
    return href;
  }
  if (href.startsWith(`/${lang}/`) || href === `/${lang}`) return href;
  return siteUrl(href, lang);
}

/**
 * Main navigation for the public chrome — reads the DB-backed menu tree from
 * `sys_navigation` (refactorCode/schema.md §1) instead of the hard-coded
 * `getNavLinks()`. Falls back to the static links when the table has no
 * active rows (fresh DB before seeding, or DB nav disabled). Only
 * `is_active` rows are rendered, ordered by `sort_order`, with `parent_id`
 * nesting into children.
 *
 * The raw row query is memoized per request with React `cache()` (the
 * header/footer/sitemap on one render share a single query, no stale
 * cross-request store); the admin nav editor revalidates the chrome paths on
 * every write (see nav-actions.ts `revalidateSiteNav`), so edits appear
 * immediately. Building the localized `NavLink[]` tree stays cheap.
 */
export async function getSiteNavLinks(
  lang: Locale,
  dict: Dictionary,
): Promise<NavLink[]> {
  const rows = await getCachedNavRows();
  if (rows.length === 0) return getNavLinks(lang, dict);

  const build = (row: SysNavigationRow): NavLink => ({
    href: prefixLocale(
      (row.internalUrl ?? row.externalUrl ?? "#") as string,
      lang,
    ),
    label: getLocalizedText(row.navTitle, lang),
    icon: row.icon ?? undefined,
    children: rows
      .filter((child) => child.parentId === row.id)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(build),
  });

  return rows
    .filter((row) => row.parentId === null)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(build);
}

/** Request-scoped `sys_navigation` rows (React `cache` — one query per render pass). */
const getCachedNavRows = cache(async (): Promise<SysNavigationRow[]> => {
  return queryNavRowsCached();
});

/** Cross-request `sys_navigation` rows — cached with the `nav` tag so the
 *  nav editor's `updateTag("nav")` refreshes the chrome immediately. */
const queryNavRowsCached = unstable_cache(
  () => queryOr(() => querySysNavigation(), []),
  ["sys-navigation-rows"],
  { tags: ["nav"], revalidate: 60 },
);

async function querySysNavigation(): Promise<SysNavigationRow[]> {
  if (!process.env.DATABASE_URL) return [];
  const [{ sysNavigation }, { getDb }, { asc, eq }] = await Promise.all([
    import("@/db/schema/navigation"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  return db
    .select()
    .from(sysNavigation)
    .where(eq(sysNavigation.isActive, true))
    .orderBy(asc(sysNavigation.sortOrder));
}

/**
 * Breadcrumb trail for a public path, derived from the `sys_navigation`
 * hierarchy — e.g. for `/th/eservices/tax-payment`: หน้าแรก › บริการ ›
 * ชำระภาษี. Walks the (cached) nav tree and returns the chain of ancestors
 * whose href prefixes the pathname, falling back to a lone "home" crumb.
 */
export async function getSiteNavBreadcrumb(
  pathname: string,
  lang: Locale,
  dict: Dictionary,
): Promise<{ label: string; href: string }[]> {
  const links = await getSiteNavLinks(lang, dict);
  const home: { label: string; href: string } = {
    label: dict.nav.home,
    href: navUrl("home", lang),
  };

  const matched: { label: string; href: string }[] = [];
  const walk = (items: NavLink[], parents: NavLink[]): boolean => {
    for (const item of items) {
      const chain = [...parents, item];
      if (item.href === pathname) {
        matched.push(...chain);
        return true;
      }
      // Prefix match: the path lives under this item (e.g. /eservices/
      // tax-payment under /eservices) — stop here unless a child matches.
      if (item.href !== "/" && pathname.startsWith(`${item.href}/`)) {
        if (item.children?.length && walk(item.children, chain)) return true;
        matched.push(...chain);
        return true;
      }
      if (item.children?.length && walk(item.children, chain)) return true;
    }
    return false;
  };

  walk(links, []);
  if (matched.length === 0) return [home];
  return [home, ...matched];
}

/**
 * Every `sys_navigation` row for the admin editor — including inactive and
 * nested ones, since the manager must show the full tree, ordered by
 * `sort_order` (children follow their parents' sort groups).
 */
export async function getNavItemsForAdmin(): Promise<SysNavigationRow[]> {
  if (!process.env.DATABASE_URL) return [];
  const [{ sysNavigation }, { getDb }, { asc }] = await Promise.all([
    import("@/db/schema/navigation"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  return db
    .select()
    .from(sysNavigation)
    .orderBy(asc(sysNavigation.sortOrder));
}
