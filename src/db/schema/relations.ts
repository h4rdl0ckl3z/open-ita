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
import { accounts, sessions, users } from "./auth-schema";
import { itaDocuments } from "./content";
import {
  auditLogs,
  departments,
  itaDocumentVersions,
} from "./governance";
import { sysNavigation } from "./navigation";

export const usersRelations = relations(users, ({ one, many }) => ({
  department: one(departments, {
    fields: [users.departmentId],
    references: [departments.id],
  }),
  sessions: many(sessions),
  accounts: many(accounts),
  createdDocuments: many(itaDocuments, { relationName: "docCreator" }),
  approvedDocuments: many(itaDocuments, { relationName: "docApprover" }),
  uploadedVersions: many(itaDocumentVersions),
  auditLogs: many(auditLogs),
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

export const departmentsRelations = relations(departments, ({ many }) => ({
  users: many(users),
  documents: many(itaDocuments),
  auditLogs: many(auditLogs),
}));

export const itaDocumentsRelations = relations(
  itaDocuments,
  ({ one, many }) => ({
    department: one(departments, {
      fields: [itaDocuments.departmentId],
      references: [departments.id],
    }),
    createdBy: one(users, {
      fields: [itaDocuments.createdById],
      references: [users.id],
      relationName: "docCreator",
    }),
    approvedBy: one(users, {
      fields: [itaDocuments.approvedById],
      references: [users.id],
      relationName: "docApprover",
    }),
    versions: many(itaDocumentVersions),
    auditLogs: many(auditLogs),
  }),
);

export const itaDocumentVersionsRelations = relations(
  itaDocumentVersions,
  ({ one }) => ({
    document: one(itaDocuments, {
      fields: [itaDocumentVersions.documentId],
      references: [itaDocuments.id],
    }),
    uploadedBy: one(users, {
      fields: [itaDocumentVersions.uploadedById],
      references: [users.id],
    }),
  }),
);

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
  department: one(departments, {
    fields: [auditLogs.departmentId],
    references: [departments.id],
  }),
  document: one(itaDocuments, {
    fields: [auditLogs.documentId],
    references: [itaDocuments.id],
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
