/**
 * OpenITA — Procurement service (e-GP announcements).
 *
 * Extracted from `data-service.ts` — provides public getters for
 * procurement items with DB-first + demo-mock fallback.
 */

import { mockProcurementItems } from "@/data/mock-data";
import type { ProcurementItem } from "@/types/open-ita";
import { IS_DEMO_MODE, queryOr } from "./_shared";

/* --------------------------------------------------------------------------
   DB query helpers
   -------------------------------------------------------------------------- */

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

/* --------------------------------------------------------------------------
   Public API
   -------------------------------------------------------------------------- */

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

/** Other procurement notices, newest first (detail-page "other notices"). */
export async function getRelatedProcurementItems(
  notice: ProcurementItem,
  limit = 3,
): Promise<ProcurementItem[]> {
  const notices = await getProcurementItems();
  return notices
    .filter((candidate) => candidate.id !== notice.id)
    .slice(0, limit);
}
