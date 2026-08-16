/**
 * OpenITA — ITA / OIT (O1–O41) seed module.
 *
 * Dedicated seed for the ITA portal tables (refactorCode/schema.md §3 —
 * `ita_documents` + `ita_indicators` + the ITA-linked posts that carry the
 * disclosure bodies). Extracted from `seed/index.ts` so the ITA dataset can
 * be re-seeded independently (`npm run db:seed` still runs everything via
 * `main()`).
 *
 * Idempotency contract (same as the rest of the seed):
 *
 * - `ita_documents` / `ita_indicators` — one row per O-code (O1–O41);
 *   `onConflictDoNothing()` on the natural key, so existing rows (including
 *   any edited in production) are never touched.
 * - **ITA-linked posts** (`posts.ita_id` set) — their `content` (disclosure
 *   body + the องค์ประกอบด้านข้อมูล checklist) follows the mock dataset as
 *   the source of truth, so re-running the seed *refreshes* it
 *   (`onConflictDoUpdate`) instead of skipping the row — this is what keeps
 *   the DB in sync when the manual checklist evolves.
 */
import { sql } from "drizzle-orm";

import { getDb } from "@/db";
import { itaDocuments, itaIndicators, posts } from "@/db/schema/content";
import { mockDocuments, mockIndicators, mockNews } from "@/data/mock-data";

/** Seeds ITA documents, indicators and ITA-linked disclosure posts. */
export async function seedIta(): Promise<void> {
  const db = getDb();

  // ITA documents + indicators — one row per O-code (O1–O41) in each table.
  await db.insert(itaDocuments).values(mockDocuments).onConflictDoNothing();
  await db.insert(itaIndicators).values(mockIndicators).onConflictDoNothing();

  // ITA-linked posts refresh their disclosure body from the mock dataset.
  await db
    .insert(posts)
    .values(mockNews.filter((post) => Boolean(post.itaId)))
    .onConflictDoUpdate({
      target: posts.id,
      set: { content: sql`excluded.content` },
    });
}
