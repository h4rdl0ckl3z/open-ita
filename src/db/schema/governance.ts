/**
 * OpenITA — Governance & ITA document-workflow schema.
 *
 * Tables that back the ITA disclosure **workflow** (plan:
 * docs/en/ita-indicators-plan.md §7–§8): which internal division owns each
 * indicator, the review/approval lifecycle of each disclosed document, its
 * revision history and the immutable audit trail. They follow the same
 * conventions as `content.ts` / `settings.ts`:
 *
 * - enums (`action`, lifecycle states, …) are **text columns with inline
 *   CHECK constraints** (not PG enum types), so adding a value is a plain
 *   column-constraint change;
 * - localized fields are **JSONB** columns typed with `$type<…>()`;
 * - every table carries the standard `created_at` / `updated_at` audit
 *   columns;
 * - single-org — **no org key** (see THEME_ENGINE.md §11).
 *
 * `ita_documents` (content.ts) carries the lifecycle `status` + approval
 * columns (they belong to the content row itself); this file adds the
 * surrounding tables and all governance relations. Row ids are uuids
 * (`pg_catalog.gen_random_uuid()`, matching `auth-schema.ts`).
 */
import { sql } from "drizzle-orm";
import {
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import type { Department } from "@/types/open-ita";

/**
 * Internal divisions (กอง/สำนัก/กลุ่มงาน). `code` is the stable machine key
 * (e.g. "FINANCE") used by RBAC scoping; `name` is bilingual. A user or
 * document belongs to at most one department.
 */
export const departments = pgTable(
  "departments",
  {
    id: uuid("id").default(sql`pg_catalog.gen_random_uuid()`).primaryKey(),
    /** Stable machine code, e.g. "FINANCE", "HR", "PROCUREMENT". */
    code: text("code").notNull(),
    name: jsonb("name").$type<Department["name"]>().notNull(),
    description: text("description"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [uniqueIndex("departments_code_idx").on(table.code)],
);

/**
 * Document revision history — one row per uploaded revision of an
 * `ita_documents` row, newest first. `version_number` is the 1-based revision
 * ordinal; the file columns describe that exact upload.
 */
/** Full rows as returned by a SELECT (includes audit timestamps). */
export type DepartmentRow = typeof departments.$inferSelect;
export type NewDepartmentRow = typeof departments.$inferInsert;

/** Re-export for consumers that want the domain shape, not the row shape. */
export type { Department };
