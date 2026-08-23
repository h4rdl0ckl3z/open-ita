/**
 * OpenITA — Drizzle relations (all tables).
 *
 * Centralized on purpose: `relations()` callbacks run **eagerly** at module
 * evaluation, so defining them inside `auth-schema.ts` / `content.ts` /
 * `governance.ts` would hit a circular-import TDZ error (those three modules
 * reference each other's tables for foreign keys). Here every table is fully
 * initialized before the relations run, and the FK `references(() => …)`
 * callbacks stay lazy in their owning modules.
 */
import { relations } from "drizzle-orm";

import {
  approvalAuditLogs,
  approvalDocuments,
  approvalSteps,
  approvalTemplateSteps,
  approvalTemplates,
} from "./approval";
import { userProfiles } from "./user-profiles";
import { accounts, sessions, users } from "./auth-schema";
import { sysNavigation } from "./navigation";
import { orgChartNodes } from "./org-chart";
import { ita, itaDocuments, itaYear } from "./ita";

export const usersRelations = relations(users, ({ one, many }) => ({
  sessions: many(sessions),
  accounts: many(accounts),
  profile: one(userProfiles),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  users: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  users: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}));

/* ── refactorCode/schema.md §3 — ITA / OIT portal ────────────────────── */

export const itaRelations = relations(ita, ({ many }) => ({
  years: many(itaYear),
}));

export const itaYearRelations = relations(itaYear, ({ one, many }) => ({
  ita: one(ita, {
    fields: [itaYear.itaCode],
    references: [ita.itaCode],
  }),
  documents: many(itaDocuments),
}));

export const itaDocumentsRelations = relations(itaDocuments, ({ one }) => ({
  itaYear: one(itaYear, {
    fields: [itaDocuments.itaYearId],
    references: [itaYear.id],
  }),
}));

/* ── refactorCode/schema.md §1 — navigation hierarchy ─────────────────── */

export const sysNavigationRelations = relations(
  sysNavigation,
  ({ one, many }) => ({
    parent: one(sysNavigation, {
      fields: [sysNavigation.parentId],
      references: [sysNavigation.id],
      relationName: "nav_hierarchy",
    }),
    children: many(sysNavigation, {
      relationName: "nav_hierarchy",
    }),
  }),
);

/* ── org chart hierarchy ──────────────────────────────────────────────── */

export const orgChartNodesRelations = relations(
  orgChartNodes,
  ({ one, many }) => ({
    parent: one(orgChartNodes, {
      fields: [orgChartNodes.parentId],
      references: [orgChartNodes.id],
      relationName: "org_chart_hierarchy",
    }),
    children: many(orgChartNodes, {
      relationName: "org_chart_hierarchy",
    }),
  }),
);

/* ── refactorCode/schema.md §4–§5 — e-approval workflow ───────────────── */

export const approvalTemplatesRelations = relations(
  approvalTemplates,
  ({ many }) => ({
    steps: many(approvalTemplateSteps),
    documents: many(approvalDocuments),
  }),
);

export const approvalTemplateStepsRelations = relations(
  approvalTemplateSteps,
  ({ one }) => ({
    template: one(approvalTemplates, {
      fields: [approvalTemplateSteps.templateId],
      references: [approvalTemplates.id],
    }),
  }),
);

export const approvalDocumentsRelations = relations(
  approvalDocuments,
  ({ one, many }) => ({
    template: one(approvalTemplates, {
      fields: [approvalDocuments.templateId],
      references: [approvalTemplates.id],
    }),
    steps: many(approvalSteps),
    approvalAudits: many(approvalAuditLogs),
  }),
);

export const approvalStepsRelations = relations(approvalSteps, ({ one }) => ({
  document: one(approvalDocuments, {
    fields: [approvalSteps.documentId],
    references: [approvalDocuments.id],
  }),
}));

export const approvalAuditLogsRelations = relations(
  approvalAuditLogs,
  ({ one }) => ({
    document: one(approvalDocuments, {
      fields: [approvalAuditLogs.documentId],
      references: [approvalDocuments.id],
    }),
  }),
);
