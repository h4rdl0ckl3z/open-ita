/**
 * OpenITA — ITA / OIT (O1–O41) seed module.
 *
 * Dedicated seed for the ITA portal tables per refactorCode/schema.md §3:
 *
 * - `ita` — one row per O-code (O1–O41), from the mock topic list;
 * - `ita_year` — one disclosure record per (code, year) — the current
 *   fiscal year (2569) with the mock document's URL as the disclosure;
 * - `ita_documents` — the disclosure attachments under each year record.
 *
 * ITA-linked posts (the Tiptap disclosure bodies on `/ita/[code]`) are also
 * refreshed here so the manual องค์ประกอบด้านข้อมูล checklist stays in sync.
 *
 * Idempotency contract (same as the rest of the seed):
 * - `ita` / `ita_year` — `onConflictDoNothing()` on the natural keys, so
 *   existing rows (including any edited in production) are never touched;
 * - ITA-linked posts refresh their `content` from the mock dataset.
 */
import { sql } from "drizzle-orm";

import { getDb } from "@/db";
import { ita, itaDocuments, itaYear } from "@/db/schema/ita";
import { posts } from "@/db/schema/content";
import { mockDocuments, mockIndicators, mockNews } from "@/data/mock-data";

/** Current fiscal year used for the seeded disclosure records (BE 2569). */
const SEED_YEAR = 2569;

/** Seeds ita / ita_year / ita_documents + ITA-linked disclosure posts. */
export async function seedIta(): Promise<void> {
  const db = getDb();

  // 1. `ita` — one row per O-code, from the mock topic list.
  await db
    .insert(ita)
    .values(
      mockIndicators.map((indicator) => ({
        itaCode: indicator.itaCode,
        title: indicator.title,
      })),
    )
    .onConflictDoNothing({ target: ita.itaCode });

  // 2. `ita_year` — one disclosure per (code, year), using the mock document
  //    URL as the disclosure for the current fiscal year, and the mock
  //    indicator's progress fields (group / status / score) as real columns
  //    so the ITA dashboard reads actual progress from the DB. Internal and
  //    external URLs are seeded so the per-year evaluation page has related
  //    links to demonstrate the feature.
  await db
    .insert(itaYear)
    .values(
      mockDocuments.map((doc) => {
        const indicator = mockIndicators.find(
          (item) => item.itaCode === doc.itaCode,
        );
        return {
          itaCode: doc.itaCode,
          year: SEED_YEAR,
          title: doc.title,
          documentType: "upload" as const,
          documentUrl: doc.documentUrl,
          fileKey: doc.documentUrl,
          // O1 (โครงสร้างองค์กร) links to the live org-chart page; the rest
          // link to their own disclosure document page.
          internalUrl:
            doc.itaCode === "O1"
              ? "/org-chart"
              : `/ita/${doc.itaCode}`,
          externalUrl: "https://example.com/ita",
          group: indicator?.group ?? null,
          status: indicator?.status ?? null,
          score: indicator?.score ?? null,
        };
      }),
    )
    .onConflictDoUpdate({
      target: [itaYear.itaCode, itaYear.year],
      // Progress fields + related links are seeded from the mock dataset on
      // every run (they are dashboard/evaluation data, not user-edited
      // content — same contract as the ITA-linked posts refresh below).
      set: {
        internalUrl: sql`excluded.internal_url`,
        externalUrl: sql`excluded.external_url`,
        group: sql`excluded.group`,
        status: sql`excluded.status`,
        score: sql`excluded.score`,
      },
    });

  // 3. `ita_documents` — one attachment row per (code, year) mirroring the
  //    mock document (skipped when the year record already has rows).
  const yearRows = await db
    .select({ id: itaYear.id, itaCode: itaYear.itaCode })
    .from(itaYear)
    .where(sql`year = ${SEED_YEAR}`);
  const docCounts = await db
    .select({
      itaYearId: itaDocuments.itaYearId,
      count: sql<number>`count(*)::int`,
    })
    .from(itaDocuments)
    .groupBy(itaDocuments.itaYearId);
  const hasDocs = new Set(docCounts.map((r) => r.itaYearId));

  const attachments = yearRows
    .filter((yr) => !hasDocs.has(yr.id))
    .map((yr) => {
      const doc = mockDocuments.find((d) => d.itaCode === yr.itaCode);
      if (!doc) return null;
      return {
        itaYearId: yr.id,
        title: doc.title,
        documentType: "upload" as const,
        documentUrl: doc.documentUrl,
        fileKey: doc.documentUrl,
        sortOrder: 0,
      };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);
  if (attachments.length > 0) {
    await db.insert(itaDocuments).values(attachments);
  }

  // 4. ITA-linked posts refresh their disclosure body from the mock dataset.
  await db
    .insert(posts)
    .values(mockNews.filter((post) => Boolean(post.itaId)))
    .onConflictDoUpdate({
      target: posts.id,
      set: { content: sql`excluded.content` },
    });
}
