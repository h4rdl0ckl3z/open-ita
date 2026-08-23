/**
 * OpenITA — Centralized Mock Dataset (barrel).
 * ⚠️ Do NOT import this file directly into UI components or pages.
 * Always go through `src/lib/data-service.ts`.
 *
 * Individual domain modules live in `src/data/mock-*.ts`.
 * This file re-exports everything for backward compatibility.
 */

export { mockDocuments } from "./mock-documents";
export { mockIndicators } from "./mock-indicators";
export { mockNews } from "./mock-news";
export { mockProcurementItems } from "./mock-procurement";
export { mockArchiveReports } from "./mock-archive";
export { mockStats } from "./mock-stats";
export { mockTheme, mockThemePresets } from "./mock-theme";
export { mockCorporateContent } from "./mock-corporate";
export { mockDynamicPages } from "./mock-dynamic-pages";
export { mockOrgChartNodes } from "./mock-org-chart";
