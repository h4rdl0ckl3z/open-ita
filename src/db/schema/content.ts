/**
 * OpenITA — Content schema.
 *
 * Production tables for the domain content entities defined in
 * `src/types/open-ita.ts` (NewsItem,
 * ProcurementNotice, ArchiveReport, EService, CorporateContent). They map the
 * domain types 1:1 and follow the conventions of `settings.ts`:
 *
 * - localized / structured fields are **JSONB** columns typed with
 *   `$type<…>()`, so a row maps to the domain types and the documents can
 *   evolve without migrations;
 * - enums (`category`, `group`, `status`, …) are **text columns with inline
 *   CHECK constraints** (not PG enum types), so adding a value is a plain
 *   column-constraint change;
 * - every table carries the standard `created_at` / `updated_at` audit
 *   columns;
 * - single-org — **no org key** (see THEME_ENGINE.md §11).
 *
 * Today the data service serves these entities from the mock dataset
 * (`src/data/mock-data.ts`) behind `SITE_CONFIG.isDemoMode`; these tables are
 * the production target for `getDocuments()` / `getIndicators()` /
 * `getNews()` / `getProcurementNotices()` / `getArchiveReports()` /
 * `getEServices()` / `getCorporateContent()`. The cross-links (O-code
 * pairing, news ↔ document category map) are conceptual and implemented in
 * `src/lib/data-service.ts` (see the ER diagram: `docs/diagrams/er-content.mmd`,
 * DATA_SCHEMA.md §9).
 *
 * `ita_documents` additionally carries the **document-workflow** columns
 * (lifecycle `status`, fiscal year, owning department, creator/approver and
 * rejection reason) — they are nullable/defaulted so existing seeded rows and
 * the mock-first data service keep working unchanged. The FK targets
 * (`departments`, `users`) and the version/audit tables live in
 * `src/db/schema/governance.ts` (plan: docs/en/ita-indicators-plan.md §8).
 */
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import type {
  CitizenManualDetail,
  CorporateContent,
  EServiceCategory,
  EServiceStatus,
  EServiceStep,
  ItaPostContent,
  LocalizedText,
  NewsItem,
} from "@/types/open-ita";

/**
 * Posts — news / announcements / job postings / events. Structured fields
 * (`body`, `category`, `media`, `jobMeta`) are JSONB so they map 1:1 to
 * `NewsItem`; `media` and `jobMeta` are nullable — a plain text post has
 * neither. `itaId` optionally links the post to an ITA indicator code
 * (O1–O41), so a post can stand in for an indicator's disclosure body.
 */
export const posts = pgTable(
  "posts",
  {
    /** Stable record id, e.g. "news-01". */
    id: text("id").primaryKey(),
    /** Optional ITA indicator code (O1–O41) this post is linked to. */
    itaId: text("ita_id"),
    title: jsonb("title").$type<LocalizedText>().notNull(),
    excerpt: jsonb("excerpt").$type<LocalizedText>().notNull(),
    /** Full article — paragraphs separated by blank lines. */
    body: jsonb("body").$type<LocalizedText>().notNull(),
    /** Free-form bilingual category; `th` is the canonical key. */
    category: jsonb("category").$type<LocalizedText>().notNull(),
    /** ISO date, YYYY-MM-DD. */
    publishDate: date("publish_date").notNull(),
    /** Optional downloadable attachment (e.g. a job-posting PDF). */
    fileUrl: text("file_url"),
    fileSize: text("file_size"),
    /** Optional rich media (events): coverImage, images[], videoUrl, youtubeId. */
    media: jsonb("media").$type<NewsItem["media"]>(),
    /** Present ⇒ this item is a job announcement. */
    jobMeta: jsonb("job_meta").$type<NewsItem["jobMeta"]>(),
    /** Optional bilingual Tiptap body (ProseMirror JSON) — composed in the
     * `/ita/[itaId]` editor for the linked indicator (when `itaId` is set). */
    content: jsonb("content").$type<ItaPostContent>(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("posts_publish_date_idx").on(table.publishDate),
  ],
);

/**
 * e-GP procurement announcements — shown on the homepage Main Content band
 * and the /e-gp hub.
 */
export const procurementNotices = pgTable(
  "procurement_notices",
  {
    /** Stable record id, e.g. "egp-01". */
    id: text("id").primaryKey(),
    title: jsonb("title").$type<LocalizedText>().notNull(),
    /** Announcement reference number, e.g. "ฉ. 12/2569". */
    refNo: jsonb("ref_no").$type<LocalizedText>().notNull(),
    /** Procurement method, e.g. "ประกวดราคาอิเล็กทรอนิกส์ (e-bidding)". */
    method: jsonb("method").$type<LocalizedText>().notNull(),
    /** Owning division, e.g. "กองช่าง". */
    department: jsonb("department").$type<LocalizedText>().notNull(),
    /** Approved budget (localized currency string). */
    budget: jsonb("budget").$type<LocalizedText>().notNull(),
    /** Longer intro shown on the notice detail page. */
    description: jsonb("description").$type<LocalizedText>().notNull(),
    /** ISO date, YYYY-MM-DD. */
    publishDate: date("publish_date").notNull(),
    /** ISO date by which bids must be submitted, YYYY-MM-DD (optional). */
    deadline: date("deadline"),
    fileUrl: text("file_url").notNull(),
    fileSize: text("file_size").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("procurement_notices_publish_date_idx").on(table.publishDate),
  ],
);

/**
 * Annual ITA assessment reports, one per Buddhist Era fiscal year
 * (`fiscal_year` is unique).
 */
export const archiveReports = pgTable(
  "archive_reports",
  {
    /** Stable record id, e.g. "ita-2569". */
    id: text("id").primaryKey(),
    /** Buddhist Era fiscal year, e.g. 2569 (= CE 2026). */
    fiscalYear: integer("fiscal_year").notNull(),
    title: jsonb("title").$type<LocalizedText>().notNull(),
    fileUrl: text("file_url").notNull(),
    fileSize: text("file_size").notNull(),
    /** ISO date, YYYY-MM-DD. */
    publishDate: date("publish_date").notNull(),
    /** 0–100 transparency score for that year (mode "number" → returns number). */
    score: numeric("score", { precision: 5, scale: 2, mode: "number" }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("archive_reports_fiscal_year_idx").on(table.fiscalYear),
  ],
);

/**
 * LAO e-services — the /eservices module. List/structured fields
 * (`prerequisites`, `steps`, `documents`) are JSONB arrays typed with
 * `LocalizedText[]` / `EServiceStep[]`; `slug` is unique and drives
 * `/eservices/[slug]`.
 */
export const eServices = pgTable(
  "e_services",
  {
    /** Stable record id, e.g. "es-01". */
    id: text("id").primaryKey(),
    /** URL slug, e.g. "tax-payment" — unique, drives /eservices/[slug]. */
    slug: text("slug").notNull().unique(),
    /** External service code, e.g. "ES-01", "O28" (`e-services.md` §2). */
    code: text("code"),
    /** Icon key shown on cards and previews (e.g. a lucide icon name). */
    icon: text("icon"),
    /** Direct URL to the real e-service system (required for ITA O28). */
    serviceUrl: text("service_url").notNull(),
    /** URL to the usage manual / guide page (required for ITA O28). */
    manualUrl: text("manual_url"),
    /**
     * Structured citizen manual — the 6 ITA O28 elements as one JSONB
     * document (ชื่องาน / ขั้นตอน / ระยะเวลา / ช่องทาง / ค่าธรรมเนียม /
     * เอกสาร). Nullable for legacy rows; `getCitizenManual()` derives a
     * complete manual from the flat fields when it is absent.
     */
    manualDetail: jsonb("manual_detail").$type<CitizenManualDetail>(),
    /** Hide from public listing without deleting the row. */
    isActive: boolean("is_active").default(true).notNull(),
    /** Manual ordering within a category listing. */
    sortOrder: integer("sort_order").default(0).notNull(),
    title: jsonb("title").$type<LocalizedText>().notNull(),
    /** One-line summary used on cards and previews. */
    shortDesc: jsonb("short_desc").$type<LocalizedText>().notNull(),
    /** Longer introduction shown on the detail page. */
    description: jsonb("description").$type<LocalizedText>().notNull(),
    category: text("category", {
      enum: ["citizen", "business", "tracking"],
    })
      .$type<EServiceCategory>()
      .notNull(),
    /** Delivery channel — drives the status badge. */
    status: text("status", {
      enum: ["online", "inperson", "hybrid"],
    })
      .$type<EServiceStatus>()
      .notNull(),
    /** Target audience. */
    audience: jsonb("audience").$type<LocalizedText>().notNull(),
    fees: jsonb("fees").$type<LocalizedText>().notNull(),
    processingTime: jsonb("processing_time").$type<LocalizedText>().notNull(),
    prerequisites: jsonb("prerequisites").$type<LocalizedText[]>().notNull(),
    steps: jsonb("steps").$type<EServiceStep[]>().notNull(),
    documents: jsonb("documents").$type<LocalizedText[]>().notNull(),
    /** Supports ThaID national digital-ID sign-in. */
    thaId: boolean("tha_id").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("e_services_category_idx").on(table.category),
  ],
);

/**
 * Per-month e-service usage counters — **separate from website visit stats**
 * (ITA/OIT §3.4: "ห้ามนำสถิติการเข้าชมเว็บหรือสถิติการรับส่งหนังสือมาใช้แทน").
 * One row per e-service per calendar month; `clickCount` counts the
 * "เข้าสู่ระบบ" (access) button presses on the card / detail page and
 * `manualCount` counts manual (คู่มือ) opens — the two O28 links. Recorded
 * client-side via `POST /api/eservices/[slug]/track` and rolled up in
 * `/admin/eservices/statistics` (monthly + quarterly views).
 */
export const eServiceStats = pgTable(
  "e_service_stats",
  {
    id: serial("id").primaryKey(),
    /** FK to the tracked service (`e_services.id`); stats vanish with it. */
    serviceId: text("service_id")
      .notNull()
      .references(() => eServices.id, { onDelete: "cascade" }),
    /** Calendar year of the period, e.g. 2026. */
    year: integer("year").notNull(),
    /** Calendar month of the period, 1–12. */
    month: integer("month").notNull(),
    /** Number of times visitors clicked "เข้าสู่ระบบ" (the real e-service). */
    clickCount: integer("click_count").default(0).notNull(),
    /** Number of times visitors opened the usage manual (คู่มือ). */
    manualCount: integer("manual_count").default(0).notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("e_service_stats_service_period_idx").on(
      table.serviceId,
      table.year,
      table.month,
    ),
    index("e_service_stats_period_idx").on(table.year, table.month),
  ],
);

/**
 * Corporate homepage content (Theme Engine Phase 4) — a **single fixed row**
 * (like `web_config`) holding the whole `CorporateContent` bundle
 * (features + testimonials + pricing) as one JSONB document. Fetched by
 * `getCorporateContent()`; section chrome lives in the dictionaries.
 */
export const corporateContent = pgTable("corporate_content", {
  /** Fixed single-row key — same singleton pattern as `web_config`. */
  id: text("id").primaryKey().default("default"),
  /** The full { features, testimonials, pricing } bundle. */
  content: jsonb("content").$type<CorporateContent>().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

/** Full rows as returned by a SELECT (includes audit timestamps). */
export type PostRow = typeof posts.$inferSelect;
export type NewPostRow = typeof posts.$inferInsert;
export type ProcurementNoticeRow = typeof procurementNotices.$inferSelect;
export type NewProcurementNoticeRow = typeof procurementNotices.$inferInsert;
export type ArchiveReportRow = typeof archiveReports.$inferSelect;
export type NewArchiveReportRow = typeof archiveReports.$inferInsert;
export type EServiceRow = typeof eServices.$inferSelect;
export type NewEServiceRow = typeof eServices.$inferInsert;
export type EServiceStatRow = typeof eServiceStats.$inferSelect;
export type NewEServiceStatRow = typeof eServiceStats.$inferInsert;
export type CorporateContentRow = typeof corporateContent.$inferSelect;
export type NewCorporateContentRow = typeof corporateContent.$inferInsert;
