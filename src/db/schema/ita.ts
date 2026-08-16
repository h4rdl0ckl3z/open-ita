/**
 * OpenITA — ITA / OIT portal schema (`refactorCode/schema.md` §3).
 *
 * The official Thai Public Sector Transparency & Integrity Assessment
 * (O1–O41) disclosure portal, restructured per the unified schema:
 *
 * - `ita` — one row per assessment topic/indicator code (e.g. "O1" …
 *   "O41"); `ita_code` is the natural primary key.
 * - `ita_year` — per-topic, per-fiscal-year records holding the disclosure
 *   for that year (document upload or external URL, e.g. 2026 / 2569);
 *   `(ita_code, year)` is unique.
 * - `ita_documents` — attachment / sub-document rows under a `ita_year`
 *   record (multiple files per disclosure with explicit sort order).
 *
 * Convention-following: localized fields are JSONB typed with `$type<…>()`,
 * enums are text columns with inline CHECK constraints, ids follow
 * `schema.md` (`serial` / `varchar` PKs), every table carries the standard
 * `created_at` / `updated_at` audit columns, and relations are centralized in
 * `relations.ts`.
 */
import {
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

import type { LocalizedText } from "@/types/open-ita";

/** Main ITA topics table (e.g. O1, O2, …, O41). */
export const ita = pgTable("ita", {
  itaCode: varchar("ita_code", { length: 20 }).primaryKey(),
  title: jsonb("title").$type<LocalizedText>().notNull(),
});

/**
 * Fiscal year / category records — one disclosure per (topic, year), plus
 * the stored dashboard progress columns (group / status / score) that the
 * ITA portal reads as real progress (seeded from the mock dataset, editable
 * through `/admin/ita-years`).
 */
export const itaYear = pgTable(
  "ita_year",
  {
    id: serial("id").primaryKey(),
    itaCode: varchar("ita_code", { length: 20 })
      .references(() => ita.itaCode, { onDelete: "cascade" })
      .notNull(),
    /** e.g. 2026 / 2569. */
    year: integer("year").notNull(),
    title: jsonb("title").$type<LocalizedText>().notNull(),
    documentType: text("document_type", {
      enum: ["upload", "external_url"],
    }).notNull(),
    documentUrl: text("document_url").notNull(),
    fileKey: text("file_key"),
    /** Link to the org's internal page/system for this disclosure (optional). */
    internalUrl: text("internal_url"),
    /** Link to an external system/source for this disclosure (optional). */
    externalUrl: text("external_url"),
    /** Progress band (O1–O41 group) — stored so the dashboard reads real progress. */
    group: text("group", {
      enum: ["basic", "procurement", "hr", "integrity"],
    }),
    /** Disclosure readiness (published / preparing / pending) — stored. */
    status: text("status", {
      enum: ["published", "preparing", "pending"],
    }),
    /** 0–100 disclosure completeness — stored (falls back to derived). */
    score: integer("score"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("ita_year_code_year_idx").on(table.itaCode, table.year),
    index("ita_year_year_idx").on(table.year),
  ],
);

/** Attachments & sub-documents under a `ita_year` record. */
export const itaDocuments = pgTable(
  "ita_documents",
  {
    id: serial("id").primaryKey(),
    itaYearId: integer("ita_year_id")
      .references(() => itaYear.id, { onDelete: "cascade" })
      .notNull(),
    title: jsonb("title").$type<LocalizedText>().notNull(),
    documentType: text("document_type", {
      enum: ["upload", "external_url"],
    }).notNull(),
    documentUrl: text("document_url").notNull(),
    fileKey: text("file_key"),
    fileSize: integer("file_size"),
    fileType: text("file_type"),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("ita_docs_year_id_idx").on(table.itaYearId),
    index("ita_docs_sort_order_idx").on(table.sortOrder),
  ],
);

export type ItaRow = typeof ita.$inferSelect;
export type NewItaRow = typeof ita.$inferInsert;
export type ItaYearRow = typeof itaYear.$inferSelect;
export type NewItaYearRow = typeof itaYear.$inferInsert;
export type ItaDocumentRow = typeof itaDocuments.$inferSelect;
export type NewItaDocumentRow = typeof itaDocuments.$inferInsert;
