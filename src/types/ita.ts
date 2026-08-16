/**
 * OpenITA — ITA portal presentation types.
 *
 * Built directly on the drizzle-orm row types inferred from the ITA tables
 * (`$inferSelect` in `src/db/schema/ita.ts`) — not on hand-written domain
 * models:
 *
 * - `ItaIndicator` — the `ita` row plus the dashboard's progress fields
 *   (group band / status / score). They are stored on `ita_year` (seeded
 *   from the mock dataset) and read back; derived defaults only fill in
 *   when a record has no stored value.
 * - `ItaDocument` — the `ita_documents` row (joined with its `ita_year`
 *   record) plus derived display fields (category band, size label, publish
 *   date). The joined `itaCode` / `year` come from the owning year row.
 *
 * The small string-union enums (`ItaGroup`, `ItaStatus`, `ItaCategory`) are
 * the same derived display concepts — kept here with the row types they
 * decorate, so `types/open-ita.ts` only holds true domain models.
 */
import type { ItaDocumentRow, ItaRow } from "@/db/schema/ita";

/** ITA indicator group — O1–O41 band (stored on ita_year; derived from the code as fallback). */
export type ItaGroup = "basic" | "procurement" | "hr" | "integrity";

/** Disclosure readiness (published / preparing / pending) — stored on ita_year. */
export type ItaStatus = "published" | "preparing" | "pending";

/** Document category band (policy / procurement / hr / budget) — derived from the code. */
export type ItaCategory = "policy" | "procurement" | "hr" | "budget";

/** One ITA topic (the drizzle `ita` row) + the dashboard's progress fields. */
export type ItaIndicator = ItaRow & {
  group: ItaGroup;
  status: ItaStatus;
  /** 0–100 disclosure completeness (stored; 100 when a year record exists as fallback). */
  score: number;
  /** Optional custom link target (mock-only today — the sidebar was removed). */
  redirectUrl?: string;
};

/** One ITA disclosure document (drizzle `ita_documents` row + its year) + derived display fields. */
export type ItaDocument = Pick<
  ItaDocumentRow,
  | "id"
  | "itaYearId"
  | "title"
  | "documentType"
  | "documentUrl"
  | "fileKey"
  | "fileSize"
  | "fileType"
  | "sortOrder"
> & {
  /** O-code of the owning year record (e.g. "O1"). */
  itaCode: string;
  /** Fiscal year of the owning year record (e.g. 2569). */
  year: number;
  category: ItaCategory;
  /** Human-readable size label (e.g. "1.2 MB") — derived from `fileSize`. */
  fileSizeLabel: string;
  /** ISO publish date (YYYY-MM-DD) derived from the year record. */
  publishDate: string;
  downloadCount: number;
};
