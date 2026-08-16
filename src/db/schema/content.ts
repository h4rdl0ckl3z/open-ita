/**
 * OpenITA — Content schema.
 *
 * Production tables for the domain content entities defined in
 * `src/types/open-ita.ts` (ItaDocument, ItaIndicator, NewsItem,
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
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { departments } from "./governance";
import { users } from "./auth-schema";

import type {
  CorporateContent,
  EServiceCategory,
  EServiceStatus,
  EServiceStep,
  ItaCategory,
  ItaDocumentStatus,
  ItaGroup,
  ItaPostContent,
  ItaStatus,
  LocalizedText,
  NewsItem,
} from "@/types/open-ita";

/** `ita_documents.status` lifecycle states (see `ItaDocumentStatus`). */
export const ITA_DOCUMENT_STATUSES = [
  "draft",
  "pending_review",
  "rejected",
  "published",
  "archived",
] as const;

/**
 * ITA documents — one row per disclosed O-code (O1–O41). `ita_code` is
 * unique, mirroring the invariant that `mockDocuments` covers every code
 * exactly once.
 */
export const itaDocuments = pgTable(
  "ita_documents",
  {
    /** Stable record id, e.g. "doc-01". */
    id: text("id").primaryKey(),
    /** NACC indicator code, e.g. "O1", "O14", "O36" — one row per code. */
    itaCode: text("ita_code").notNull().unique(),
    title: jsonb("title").$type<LocalizedText>().notNull(),
    category: text("category", {
      enum: ["policy", "procurement", "hr", "budget"],
    })
      .$type<ItaCategory>()
      .notNull(),
    /** Path to the disclosed PDF under public/downloads/ in demo mode. */
    fileUrl: text("file_url").notNull(),
    /** Human-readable size, e.g. "1.2 MB". */
    fileSize: text("file_size").notNull(),
    /** ISO date, YYYY-MM-DD. */
    publishDate: date("publish_date").notNull(),
    downloadCount: integer("download_count").notNull().default(0),

    /* ── ITA document workflow (plan §8) ─────────────────────────────── */
    /** Review/approval lifecycle state — see `ItaDocumentStatus`. */
    status: text("status", { enum: ITA_DOCUMENT_STATUSES })
      .$type<ItaDocumentStatus>()
      .default("draft")
      .notNull(),
    /** Buddhist Era fiscal year the disclosure belongs to, e.g. 2569. */
    fiscalYear: integer("fiscal_year").default(2569).notNull(),
    /** Optional bilingual description shown above the file list. */
    description: jsonb("description").$type<LocalizedText>(),
    /** Why the document was sent back for revision (when `status` = rejected). */
    rejectionReason: text("rejection_reason"),
    /** Owning division — the RBAC scoping unit (null = not yet assigned). */
    departmentId: uuid("department_id").references(() => departments.id, {
      onDelete: "set null",
    }),
    /** User who created/drafted the disclosure. */
    createdById: uuid("created_by_id").references(() => users.id, {
      onDelete: "set null",
    }),
    /** User who approved the publication. */
    approvedById: uuid("approved_by_id").references(() => users.id, {
      onDelete: "set null",
    }),
    /** When the document was approved/published (null = not yet approved). */
    approvedAt: timestamp("approved_at", { withTimezone: true }),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("ita_documents_category_idx").on(table.category),
    index("ita_documents_status_idx").on(table.status),
    index("ita_documents_department_idx").on(table.departmentId),
    index("ita_documents_code_year_idx").on(table.itaCode, table.fiscalYear),
  ],
);

/**
 * ITA dashboard indicators — one row per code (O1–O41), same O-coverage as
 * `ita_documents`; `code` is the shared join key between the two arrays.
 */
export const itaIndicators = pgTable(
  "ita_indicators",
  {
    /** NACC indicator code, e.g. "O1" … "O41". */
    code: text("code").primaryKey(),
    title: jsonb("title").$type<LocalizedText>().notNull(),
    group: text("group", {
      enum: ["basic", "procurement", "hr", "integrity"],
    })
      .$type<ItaGroup>()
      .notNull(),
    status: text("status", {
      enum: ["published", "preparing", "pending"],
    })
      .$type<ItaStatus>()
      .notNull(),
    /** 0–100 disclosure-completeness score. */
    score: integer("score").notNull(),
    /** Optional custom link target — overrides the indicator's post page
     * (`/ita/[code]`, which renders the Tiptap-authored body) with a custom
     * "Sidebar redirect URL" for disclosures hosted elsewhere. */
    redirectUrl: text("redirect_url"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("ita_indicators_group_idx").on(table.group),
  ],
);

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
    serviceUrl: text("service_url"),
    /** URL to the usage manual / guide page (required for ITA O28). */
    manualUrl: text("manual_url"),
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
export type ItaDocumentRow = typeof itaDocuments.$inferSelect;
export type NewItaDocumentRow = typeof itaDocuments.$inferInsert;
export type ItaIndicatorRow = typeof itaIndicators.$inferSelect;
export type NewItaIndicatorRow = typeof itaIndicators.$inferInsert;
export type PostRow = typeof posts.$inferSelect;
export type NewPostRow = typeof posts.$inferInsert;
export type ProcurementNoticeRow = typeof procurementNotices.$inferSelect;
export type NewProcurementNoticeRow = typeof procurementNotices.$inferInsert;
export type ArchiveReportRow = typeof archiveReports.$inferSelect;
export type NewArchiveReportRow = typeof archiveReports.$inferInsert;
export type EServiceRow = typeof eServices.$inferSelect;
export type NewEServiceRow = typeof eServices.$inferInsert;
export type CorporateContentRow = typeof corporateContent.$inferSelect;
export type NewCorporateContentRow = typeof corporateContent.$inferInsert;
