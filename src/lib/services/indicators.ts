/**
 * OpenITA — Indicators service (ITA/OIT O1–O41 indicators).
 *
 * Extracted from `data-service.ts` — provides public getters for ITA
 * indicators, org stats, component progress, and ITA posts.
 */

import {
  mockDocuments,
  mockIndicators,
  mockNews,
  mockStats,
} from "@/data/mock-data";
import type { ItaIndicator, ItaGroup } from "@/types/ita";
import type { NewsItem, OrgStats } from "@/types/open-ita";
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

async function queryDocuments() {
  const [{ itaDocuments, itaYear }, { getDb }, { asc, eq }] = await Promise.all([
    import("@/db/schema/ita"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  return db
    .select()
    .from(itaDocuments)
    .innerJoin(itaYear, eq(itaDocuments.itaYearId, itaYear.id))
    .orderBy(asc(itaYear.itaCode), asc(itaDocuments.sortOrder));
}

async function queryArchiveReports() {
  const [{ archiveReports }, { getDb }, { desc }] = await Promise.all([
    import("@/db/schema/content"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  return db
    .select()
    .from(archiveReports)
    .orderBy(desc(archiveReports.fiscalYear));
}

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

/* --------------------------------------------------------------------------
   Public API
   -------------------------------------------------------------------------- */

export async function getIndicators(): Promise<ItaIndicator[]> {
  if (process.env.DATABASE_URL) {
    const rows = await queryOr(() => queryIndicators(), []);
    if (rows.length > 0) return rows;
  }
  if (IS_DEMO_MODE) return mockIndicators;
  return [];
}

/**
 * Org-level summary stats (homepage counters + admin dashboard).
 * DB-first; mock fallback in demo mode.
 */
export async function getOrgStats(): Promise<OrgStats> {
  if (process.env.DATABASE_URL) {
    const [docRows, indicators, reportRows] = await Promise.all([
      queryOr(() => queryDocuments(), []),
      queryOr(() => queryIndicators(), []),
      queryOr(() => queryArchiveReports(), []),
    ]);
    if (docRows.length > 0 || indicators.length > 0) {
      return {
        indicatorsTotal: indicators.length,
        documentsTotal: docRows.length,
        downloadsTotal: mockStats.downloadsTotal,
        transparencyScore: reportRows[0]?.score ?? mockStats.transparencyScore,
      };
    }
  }
  if (IS_DEMO_MODE) return mockStats;
  return { indicatorsTotal: 0, documentsTotal: 0, downloadsTotal: 0, transparencyScore: 0 };
}

/**
 * Published / total data-component counts per indicator code, derived from
 * the posts' `content.components` checklist.
 */
export async function getItaComponentProgress(): Promise<
  Record<string, { published: number; total: number }>
> {
  const { getNews } = await import("./news");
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

/** The post linked to an ITA indicator code (`posts.ita_id`), if any. */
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

/** Upsert the Tiptap body for an ITA indicator onto its linked post. */
export async function publishItaPost(input: {
  itaId: string;
  document: import("@/types/ita").ItaDocument;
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
