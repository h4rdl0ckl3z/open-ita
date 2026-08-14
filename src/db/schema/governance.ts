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
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import type { AuditLog, Department, ItaDocumentVersion } from "@/types/open-ita";
import { users } from "./auth-schema";
import { itaDocuments } from "./content";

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
export const itaDocumentVersions = pgTable(
  "ita_document_versions",
  {
    id: uuid("id").default(sql`pg_catalog.gen_random_uuid()`).primaryKey(),
    /** `ita_documents.id` is a text key (e.g. "doc-14") — match it. */
    documentId: text("document_id")
      .notNull()
      .references(() => itaDocuments.id, { onDelete: "cascade" }),
    /** 1, 2, 3… — the revision ordinal within this document. */
    versionNumber: integer("version_number").notNull(),
    fileUrl: text("file_url").notNull(),
    fileName: text("file_name").notNull(),
    /** File size in bytes. */
    fileSize: integer("file_size").notNull(),
    uploadedById: uuid("uploaded_by_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    /** Free-text note recording what changed in this revision. */
    changeNote: text("change_note"),
    uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("ita_document_versions_document_idx").on(table.documentId),
    index("ita_document_versions_uploaded_by_idx").on(table.uploadedById),
  ],
);

/**
 * Immutable audit-trail entries (government compliance checklist #1): every
 * CREATE / UPDATE / APPROVE / DELETE is recorded with the acting user, their
 * department, the affected document and request metadata for retroactive
 * inspection. `onDelete: "set null"` keeps history when a user, department or
 * document is removed.
 */
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").default(sql`pg_catalog.gen_random_uuid()`).primaryKey(),
    /** e.g. "CREATE_DOCUMENT", "APPROVE_DOCUMENT", "DELETE_DOCUMENT". */
    action: text("action").notNull(),
    details: text("details"),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    departmentId: uuid("department_id").references(() => departments.id, {
      onDelete: "set null",
    }),
    /** `ita_documents.id` is a text key (e.g. "doc-14") — match it. */
    documentId: text("document_id").references(() => itaDocuments.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("audit_logs_user_idx").on(table.userId),
    index("audit_logs_action_idx").on(table.action),
    index("audit_logs_document_idx").on(table.documentId),
    index("audit_logs_created_at_idx").on(table.createdAt),
  ],
);

/** Full rows as returned by a SELECT (includes audit timestamps). */
export type DepartmentRow = typeof departments.$inferSelect;
export type NewDepartmentRow = typeof departments.$inferInsert;
export type ItaDocumentVersionRow = typeof itaDocumentVersions.$inferSelect;
export type NewItaDocumentVersionRow = typeof itaDocumentVersions.$inferInsert;
export type AuditLogRow = typeof auditLogs.$inferSelect;
export type NewAuditLogRow = typeof auditLogs.$inferInsert;

/** Re-export for consumers that want the domain shape, not the row shape. */
export type { AuditLog, Department, ItaDocumentVersion };
