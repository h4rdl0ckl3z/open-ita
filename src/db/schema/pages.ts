/**
 * OpenITA — Tiptap rich-text pages (`refactorCode/tiptap.md`).
 *
 * Stores Tiptap/ProseMirror editor output (`editor.getJSON()`) as native
 * PostgreSQL `jsonb`, one document per language (`LocalizedTiptapContent`).
 * This is the canonical home for long-form editable page bodies — separate
 * from `dynamic_pages` (Craft.js layout trees) and from `posts` (news /
 * ITA indicator bodies) so a generic admin page editor can target it without
 * touching either.
 */
import {
  jsonb,
  pgTable,
  serial,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";
import type { JSONContent } from "@tiptap/react";

import type { LocalizedText } from "@/types/open-ita";

/** Bilingual Tiptap JSON — `editor.getJSON()` output per language. */
export type LocalizedTiptapContent = {
  th: JSONContent;
  en: JSONContent;
};

/**
 * One editable page — a stable `slug` (unique, drives the public URL) plus
 * a localized title and the bilingual Tiptap body.
 */
export const pages = pgTable(
  "pages",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 255 }).notNull(),
    title: jsonb("title").$type<LocalizedText>().notNull(),
    /** Tiptap Rich Text Content stored natively as JSONB (per language). */
    content: jsonb("content").$type<LocalizedTiptapContent>().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [uniqueIndex("pages_slug_unique").on(table.slug)],
);

export type PagesRow = typeof pages.$inferSelect;
export type NewPagesRow = typeof pages.$inferInsert;
