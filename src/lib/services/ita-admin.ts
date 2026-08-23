/**
 * OpenITA — ITA Admin service (ITA years, score history, evaluation, assessment).
 *
 * Extracted from `data-service.ts` — provides admin-facing ITA year
 * management, score history, year evaluation pages, and the public
 * assessment API payload.
 */

import {
  mockArchiveReports,
  mockDocuments,
  mockIndicators,
} from "@/data/mock-data";
import type { LocalizedText } from "@/types/open-ita";
import type {
  ItaDocument,
  ItaGroup,
  ItaIndicator,
  ItaStatus,
} from "@/types/ita";
import type { ItaDocumentRow, ItaYearRow } from "@/db/schema/ita";
import { IS_DEMO_MODE, queryOr } from "./_shared";

/* --------------------------------------------------------------------------
   Derived helpers
   -------------------------------------------------------------------------- */

/** O-code → group band (NACC O1–O41), derived — not stored. */
function itaGroupFromCode(code: string): ItaGroup {
  const n = parseInt(code.replace(/\D/g, ""), 10);
  if (Number.isNaN(n)) return "basic";
  if (n >= 1 && n <= 9) return "basic";
  if (n >= 10 && n <= 17) return "procurement";
  if (n >= 18 && n <= 26) return "hr";
  return "integrity";
}

/* --------------------------------------------------------------------------
   Types
   -------------------------------------------------------------------------- */

/** One disclosure year record + its attachments (admin editor load shape). */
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

/** One indicator's score cell for one fiscal year (admin score history). */
export interface ItaScoreHistoryCell {
  score: number | null;
  status: ItaStatus | null;
}

/** One indicator row of the admin score history — cells keyed by year. */
export interface ItaScoreHistoryRow {
  itaCode: string;
  title: LocalizedText;
  group: ItaGroup;
  years: Record<number, ItaScoreHistoryCell>;
}

/** Admin score history — indicators × fiscal years. */
export interface ItaScoreHistory {
  rows: ItaScoreHistoryRow[];
  years: number[];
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
  internalUrl: string | null;
  externalUrl: string | null;
  documents: ItaYearEvaluationDocument[];
}

/** Per-year ITA evaluation page payload (`/ita/evaluation/[year]`). */
export interface ItaYearEvaluation {
  year: number;
  years: number[];
  indicators: ItaYearEvaluationIndicator[];
  summary: {
    averageScore: number | null;
    scoredCount: number;
    withDocuments: number;
    total: number;
  };
}

/** Related links of an indicator's most recent `ita_year` disclosure. */
export interface ItaYearLinks {
  year: number;
  internalUrl: string | null;
  externalUrl: string | null;
}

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

/** The ITA / OIT assessment payload for one indicator code. */
export interface ItaAssessment {
  itaCode: string;
  title: LocalizedText;
  years: ItaAssessmentYear[];
}

/** Current fiscal year (BE) used by the demo assessment fallback. */
const CURRENT_FISCAL_YEAR = 2569;

/* --------------------------------------------------------------------------
   DB query helpers
   -------------------------------------------------------------------------- */

async function queryIndicators(year?: number): Promise<ItaIndicator[]> {
  const [{ ita, itaYear }, { getDb }, { asc, desc, eq }] = await Promise.all([
    import("@/db/schema/ita"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const topics = await db.select().from(ita).orderBy(asc(ita.itaCode));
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
      latestByCode.set(y.itaCode, y);
    }
  }
  return topics.map((topic) => {
    const latest = latestByCode.get(topic.itaCode);
    return {
      ...topic,
      group: latest?.group ?? itaGroupFromCode(topic.itaCode),
      status: latest?.status ?? (latest ? "published" : "pending"),
      score: latest?.score ?? (latest ? 100 : 0),
    };
  });
}

/* --------------------------------------------------------------------------
   Public API — ITA Years (Admin)
   -------------------------------------------------------------------------- */

/**
 * All ITA topics with their disclosure-year records (admin `/admin/ita-years`
 * list). Grouped by indicator code; years newest-first. DB-only.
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

/** One disclosure year record + its attachment rows (admin editor load). */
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

/* --------------------------------------------------------------------------
   Public API — Score History (Admin)
   -------------------------------------------------------------------------- */

/** Per-indicator, per-year disclosure scores for the admin score-history page. */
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

/* --------------------------------------------------------------------------
   Public API — Year Evaluation (Public + Admin)
   -------------------------------------------------------------------------- */

/** Per-year ITA review payload — every indicator with its disclosure row. */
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

      const rowByCode = new Map(yearRows.map((row) => [row.itaCode, row]));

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
      const years = allYears.map((row) => row.year).sort((a, b) => b - a);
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
    }
  }

  // Demo dataset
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

/* --------------------------------------------------------------------------
   Public API — ITA Year Links (Public sidebar)
   -------------------------------------------------------------------------- */

/** Latest disclosure links for one indicator code (`/ita/[code]` sidebar). */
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

/* --------------------------------------------------------------------------
   Public API — Assessment API (GET /api/ita/[code])
   -------------------------------------------------------------------------- */

/** Build the assessment payload for one indicator code. DB-first, mock fallback. */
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

  // Demo mode
  const indicator = mockIndicators.find(
    (item) => item.itaCode === normalized,
  );
  if (!indicator) return undefined;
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

/**
 * All indicator codes with their latest-year progress — the
 * `GET /api/ita` index. DB-first; mock fallback in demo mode.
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
  const indicators =
    process.env.DATABASE_URL
      ? await queryOr(() => queryIndicators(year), [])
      : [];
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
