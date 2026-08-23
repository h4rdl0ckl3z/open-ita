/**
 * OpenITA — Archive Reports service (ITA assessment reports).
 *
 * Extracted from `data-service.ts` — provides public getters for archive
 * reports and ITA score trends with DB-first + demo-mock fallback.
 */

import { mockArchiveReports } from "@/data/mock-data";
import type { ArchiveReport } from "@/types/open-ita";
import { IS_DEMO_MODE, queryOr } from "./_shared";

/* --------------------------------------------------------------------------
   Types
   -------------------------------------------------------------------------- */

/** One point of the admin ITA score-trend chart. */
export interface ItaScoreTrendPoint {
  year: number;
  score: number;
}

/* --------------------------------------------------------------------------
   DB query helpers
   -------------------------------------------------------------------------- */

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

/* --------------------------------------------------------------------------
   Public API
   -------------------------------------------------------------------------- */

export async function getArchiveReports(): Promise<ArchiveReport[]> {
  if (process.env.DATABASE_URL) {
    const rows = await queryOr(() => queryArchiveReports(), []);
    if (rows.length > 0) return rows;
  }
  if (IS_DEMO_MODE) return mockArchiveReports;
  return [];
}

/**
 * Yearly ITA assessment scores for the admin dashboard trend chart — oldest
 * year first (ascending), so the chart reads left-to-right over time.
 */
export async function getItaScoreTrend(): Promise<ItaScoreTrendPoint[]> {
  const reports = await getArchiveReports();
  return reports
    .map((report) => ({ year: report.fiscalYear, score: report.score }))
    .sort((a, b) => a.year - b.year);
}
