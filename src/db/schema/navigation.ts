/**
 * OpenITA — Dynamic navigation & pages schema (`refactorCode/schema.md` §1–§2).
 *
 * Tables that back the platform's navigational tree and dynamic page
 * rendering:
 *
 * - `sys_navigation` — self-referencing, multi-level header/footer menus with
 *   localized titles (`th`/`en`), internal or external targets, and explicit
 *   sort order;
 * - `dynamic_pages` — one row per page slug holding the Craft.js layout tree
 *   (`layout_nodes`) plus an ordered array of typed content blocks
 *   (`content_blocks`, the `DynamicBlock` union) for fallback rendering.
 *
 * Convention-following: localized fields are JSONB columns typed with
 * `$type<…>()`; every table carries the standard `created_at` / `updated_at`
 * audit columns; ids follow `schema.md` (`serial`).
 */
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

import type { LocalizedText } from "@/types/open-ita";

/** Craft.js dynamic layout payload structure (serialized node tree). */
export type CraftSerializedNodes = Record<string, unknown>;

/**
 * Universal dynamic block structure for content attachments and components
 * (`schema.md` — the `content_blocks` payload of `dynamic_pages`).
 */
export type DynamicBlock = {
  id: string;
  type:
    | "text"
    | "accordion"
    | "file_list"
    | "embed_url"
    | "gallery"
    | "custom_html";
  title?: LocalizedText;
  content?: LocalizedText;
  fileType?: "pdf" | "docx" | "xlsx" | "image" | "link";
  url?: string;
  fileKey?: string;
  fileSize?: number;
  metadata?: Record<string, unknown>;
  orderIndex: number;
};

/**
 * Navigation menu entries — self-referencing for hierarchical tree menus
 * (`parentId` → `id`, see `sysNavigationRelations`).
 */
export const sysNavigation = pgTable(
  "sys_navigation",
  {
    id: serial("id").primaryKey(),
    /** Parent menu entry — null for root-level items. */
    parentId: integer("parent_id"),
    navTitle: jsonb("nav_title").$type<LocalizedText>().notNull(),
    /** Lucide icon key rendered by the bottom nav / mobile sheet (optional). */
    icon: varchar("icon", { length: 100 }),
    internalUrl: varchar("internal_url", { length: 255 }),
    externalUrl: varchar("external_url", { length: 500 }),
    /** '_self' | '_blank'. */
    target: varchar("target", { length: 10 }).default("_self").notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    parentIdIdx: index("sys_nav_parent_id_idx").on(table.parentId),
    sortOrderIdx: index("sys_nav_sort_order_idx").on(table.sortOrder),
  }),
);

/**
 * Dynamic pages — one row per unique `slug`; the layout is the Craft.js
 * serialized tree (`layout_nodes`) with a typed block fallback
 * (`content_blocks`).
 */
export const dynamicPages = pgTable(
  "dynamic_pages",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 255 }).notNull(),
    title: jsonb("title").$type<LocalizedText>().notNull(),
    metaDescription: jsonb("meta_description").$type<LocalizedText>(),
    /** Craft.js layout tree or dynamic block array. */
    layoutNodes: jsonb("layout_nodes").$type<CraftSerializedNodes>().notNull(),
    contentBlocks: jsonb("content_blocks")
      .$type<DynamicBlock[]>()
      .default([])
      .notNull(),
    isPublished: boolean("is_published").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    slugIdx: uniqueIndex("dynamic_pages_slug_idx").on(table.slug),
    publishedIdx: index("dynamic_pages_published_idx").on(table.isPublished),
  }),
);

/** Full rows as returned by a SELECT (includes audit timestamps). */
export type SysNavigationRow = typeof sysNavigation.$inferSelect;
export type NewSysNavigationRow = typeof sysNavigation.$inferInsert;
export type DynamicPageRow = typeof dynamicPages.$inferSelect;
export type NewDynamicPageRow = typeof dynamicPages.$inferInsert;
