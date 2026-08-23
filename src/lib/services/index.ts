/**
 * OpenITA — Services barrel (re-exports everything from domain modules).
 *
 * This file re-exports every public symbol from the domain services so
 * that the existing `@/lib/data-service` import path continues to work
 * without any consumer changes. Individual modules can also be imported
 * directly for new code (e.g. `import { getNews } from "@/lib/services/news"`).
 */

// ── Shared utilities ──────────────────────────────────────────────────
export { queryOr, IS_DEMO_MODE } from "./_shared";

// ── Documents ─────────────────────────────────────────────────────────
export {
  getDocuments,
  getDocumentByCode,
  getRelatedDocuments,
  getRecentDocuments,
  getCategoryCounts,
} from "./documents";

// ── News ──────────────────────────────────────────────────────────────
export {
  getNews,
  getNewsById,
  getGalleryAlbums,
  getRelatedNews,
  getRelatedNewsForDocument,
  getRelatedDocumentsForNews,
  getJobOpenings,
  NEWS_CATEGORIES_BY_DOC_CATEGORY,
  DOC_CATEGORIES_BY_NEWS_CATEGORY,
} from "./news";

// ── Procurement ───────────────────────────────────────────────────────
export {
  getProcurementItems,
  getProcurementItemById,
  getRelatedProcurementItems,
} from "./procurement";

// ── Indicators ────────────────────────────────────────────────────────
export {
  getIndicators,
  getOrgStats,
  getItaComponentProgress,
  getPostByItaId,
  publishItaPost,
} from "./indicators";

// ── Archive Reports ───────────────────────────────────────────────────
export {
  getArchiveReports,
  getItaScoreTrend,
} from "./archive-reports";
export type { ItaScoreTrendPoint } from "./archive-reports";

// ── e-Services (linked) ───────────────────────────────────────────────
export {
  getEServices,
  getEServiceBySlug,
  getRelatedEServices,
  getEServiceCategoryCounts,
  getEServicesForAdmin,
  getEServiceBySlugForAdmin,
  getEServiceUsageStats,
} from "./eservices";
export type { EServiceUsageStatRow, EServiceUsageStats } from "./eservices";

// ── Basic e-Services (on-site submissions) ─────────────────────────────
export {
  getBasicEServices,
  getBasicEServiceByCode,
  getBasicEServiceSubmissionsForAdmin,
  getBasicEServiceSubmissionById,
} from "./basic-eservices";
export type {
  BasicSubmissionEmailRecord,
  BasicSubmissionLineRecord,
} from "./basic-eservices";

// ── Site Config ───────────────────────────────────────────────────────
export {
  getWebConfig,
  getSiteConfig,
  publishSiteConfig,
  getCorporateContent,
  getUsersByIds,
} from "./site-config";

// ── Theme ─────────────────────────────────────────────────────────────
export {
  getOrgTheme,
  getActiveThemeSettings,
  getThemeSettingsList,
  publishTheme,
  getThemePresets,
} from "./theme";
export type { ThemeSettingsListItem } from "./theme";

// ── Admin (dashboard + audit logs) ────────────────────────────────────
export {
  getAdminDashboardStats,
  getAuditLogs,
  getAuditLogsExport,
} from "./admin";
export type {
  AdminDashboardStats,
  AuditLogFilters,
  AuditLogPage,
} from "./admin";

// ── Pages (Tiptap + Craft.js + internal URLs) ─────────────────────────
export {
  getPages,
  getPageBySlug,
  getDynamicPages,
  getDynamicPageForAdmin,
  getDynamicPageBySlug,
  getInternalUrlOptions,
} from "./pages";
export type { DynamicPageContent, InternalUrlOption } from "./pages";

// ── Navigation ────────────────────────────────────────────────────────
export {
  getSiteNavLinks,
  getSiteNavBreadcrumb,
  getNavItemsForAdmin,
} from "./navigation";

// ── ITA Admin (years, score history, evaluation, assessment) ───────────
export {
  getItaYearsForAdmin,
  getItaYearAdminRecord,
  getItaScoreHistory,
  getItaYearEvaluation,
  getItaYearLinks,
  getItaAssessmentByCode,
  getItaAssessmentIndex,
} from "./ita-admin";
export type {
  ItaYearAdminRecord,
  ItaYearAdminGroup,
  ItaScoreHistoryCell,
  ItaScoreHistoryRow,
  ItaScoreHistory,
  ItaYearEvaluationDocument,
  ItaYearEvaluationIndicator,
  ItaYearEvaluation,
  ItaYearLinks,
  ItaAssessmentDocument,
  ItaAssessmentYear,
  ItaAssessment,
} from "./ita-admin";
