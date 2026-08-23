/**
 * OpenITA — Documents service (ITA documents O1–O41).
 *
 * Extracted from `data-service.ts` — provides public getters for ITA
 * documents with DB-first + demo-mock fallback.
 */

import { mockDocuments } from "@/data/mock-data";
import type { ItaDocument } from "@/types/ita";
import { IS_DEMO_MODE, queryOr } from "./_shared";

/* --------------------------------------------------------------------------
   DB query helpers (lazy imports — only run when DATABASE_URL is set)
   -------------------------------------------------------------------------- */

/** Human-readable file size label (e.g. "1.2 MB") from a byte count. */
function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${Math.round((bytes / (1024 * 1024)) * 10) / 10} MB`;
}

/** O-code → document category (policy/procurement/hr/budget), derived. */
function itaCategoryFromCode(code: string): ItaDocument["category"] {
  const n = parseInt(code.replace(/\D/g, ""), 10);
  if (Number.isNaN(n)) return "policy";
  if (n >= 10 && n <= 17) return "procurement";
  if (n >= 18 && n <= 26) return "hr";
  return "policy";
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

/* --------------------------------------------------------------------------
   Public API
   -------------------------------------------------------------------------- */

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

export async function getCategoryCounts(): Promise<Record<ItaDocument["category"], number>> {
  const documents = await getDocuments();
  return documents.reduce<Record<ItaDocument["category"], number>>(
    (counts, doc) => {
      counts[doc.category] += 1;
      return counts;
    },
    { policy: 0, procurement: 0, hr: 0, budget: 0 },
  );
}
