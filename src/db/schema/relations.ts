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

import { accounts, sessions, users } from "./auth-schema";
import { itaDocuments } from "./content";
import {
  auditLogs,
  departments,
  itaDocumentVersions,
} from "./governance";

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
