/**
 * OpenITA — Organizational chart schema.
 *
 * A self-referencing node tree rendered as a React Flow org chart
 * (DynamicOrgChart). Each row is one chart node (position, division,
 * department) with:
 *
 * - `parent_id` — hierarchy pointer (null for the root, e.g. the mayor /
 *   permanent secretary); no DB-level self-FK so the tree can be rewritten
 *   freely — cycles are rejected by the API (`/api/org-chart/[id]` walks the
 *   ancestor chain) — mirroring `sys_navigation`;
 * - `name` / `role` — bilingual JSONB labels (same convention as every
 *   localized column);
 * - `position_x` / `position_y` — canvas coordinates persisted so the
 *   admin's drag-and-drop layout survives reloads;
 * - `sort_order` — sibling ordering (left-to-right), renumbered by the API
 *   whenever a node's position or parent changes;
 * - `image_url` — optional portrait photo (e.g. an executive) uploaded via
 *   the admin form (`/api/covers` pipeline) and shown on the node card.
 *
 * Deleting a node removes its whole subtree at the application layer (the
 * API walks the tree and deletes descendants first).
 */
import {
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

import type { LocalizedText } from "@/types/open-ita";

export const orgChartNodes = pgTable(
  "org_chart_nodes",
  {
    id: serial("id").primaryKey(),
    /** Parent node id — null for the root node (no DB FK, see header). */
    parentId: integer("parent_id"),
    name: jsonb("name").$type<LocalizedText>().notNull(),
    /** Position title, e.g. ปลัด อบต. / หัวหน้าสำนักปลัด. */
    role: jsonb("role").$type<LocalizedText>().notNull(),
    /** React Flow canvas X coordinate. */
    positionX: doublePrecision("position_x").default(0).notNull(),
    /** React Flow canvas Y coordinate. */
    positionY: doublePrecision("position_y").default(0).notNull(),
    /** Left-to-right ordering fallback among siblings. */
    sortOrder: integer("sort_order").default(0).notNull(),
    /** Optional node photo (executive portrait) — served by /api/covers. */
    imageUrl: text("image_url"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => ({
    parentIdIdx: index("org_chart_parent_id_idx").on(table.parentId),
  }),
);

/** Full row as returned by a SELECT (includes audit timestamps). */
export type OrgChartNodeRow = typeof orgChartNodes.$inferSelect;
/** Row shape accepted by an INSERT. */
export type NewOrgChartNodeRow = typeof orgChartNodes.$inferInsert;
