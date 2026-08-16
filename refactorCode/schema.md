Here is the unified, production-ready `schema.ts` file written in **Drizzle ORM (PostgreSQL)**. It consolidates all features—**Dynamic Navigation**, **Dynamic Pages & Craft.js Layouts**, **ITA/OIT Portal (O1–O41)**, **e-Approval Workflow**, and **System Audit Logs**—into a single, highly optimized schema with explicit relationships and database indexes.

---

### **Full Unified Database Schema (`schema.ts`)**

```typescript
import {
  pgTable,
  serial,
  integer,
  varchar,
  text,
  boolean,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ======================================================================
// 0. SHARED TYPES & LOCALE DEFINITIONS
// ======================================================================

export type SupportedLocale = "th" | "en";

export type LocalizedText = {
  th: string;
  en: string;
};

// Craft.js Dynamic Layout Payload Structure
export type CraftSerializedNodes = Record<string, any>;

// Universal dynamic block structure for content attachments and components
export type DynamicBlock = {
  id: string;
  type: "text" | "accordion" | "file_list" | "embed_url" | "gallery" | "custom_html";
  title?: LocalizedText;
  content?: LocalizedText;
  fileType?: "pdf" | "docx" | "xlsx" | "image" | "link";
  url?: string;
  fileKey?: string;
  fileSize?: number;
  metadata?: Record<string, any>;
  orderIndex: number;
};

// Document status lifecycle for e-Approval
export type ApprovalStatus =
  | "draft"
  | "pending"
  | "approved"
  | "rejected"
  | "canceled";

// Step status within an e-Approval workflow
export type StepStatus = "pending" | "approved" | "rejected" | "skipped";

// ======================================================================
// 1. DYNAMIC NAVIGATION MENU
// ======================================================================

export const sysNavigation = pgTable(
  "sys_navigation",
  {
    id: serial("id").primaryKey(),
    parentId: integer("parent_id"), // Self-referencing for hierarchical tree menus
    navTitle: jsonb("nav_title").$type<LocalizedText>().notNull(),
    internalUrl: varchar("internal_url", { length: 255 }),
    externalUrl: varchar("external_url", { length: 500 }),
    target: varchar("target", { length: 10 }).default("_self").notNull(), // '_self' | '_blank'
    sortOrder: integer("sort_order").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    parentIdIdx: index("sys_nav_parent_id_idx").on(table.parentId),
    sortOrderIdx: index("sys_nav_sort_order_idx").on(table.sortOrder),
  })
);

export const sysNavigationRelations = relations(sysNavigation, ({ one, many }) => ({
  parent: one(sysNavigation, {
    fields: [sysNavigation.parentId],
    references: [sysNavigation.id],
    relationName: "nav_hierarchy",
  }),
  children: many(sysNavigation, {
    relationName: "nav_hierarchy",
  }),
}));

// ======================================================================
// 2. DYNAMIC PAGES & CRAFT.JS LAYOUTS
// ======================================================================

export const dynamicPages = pgTable(
  "dynamic_pages",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 255 }).notNull(),
    title: jsonb("title").$type<LocalizedText>().notNull(),
    metaDescription: jsonb("meta_description").$type<LocalizedText>(),
    
    // Craft.js layout tree or dynamic block array
    layoutNodes: jsonb("layout_nodes").$type<CraftSerializedNodes>().notNull(),
    contentBlocks: jsonb("content_blocks").$type<DynamicBlock[]>().default([]).notNull(),

    isPublished: boolean("is_published").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    slugIdx: uniqueIndex("dynamic_pages_slug_idx").on(table.slug),
    publishedIdx: index("dynamic_pages_published_idx").on(table.isPublished),
  })
);

// ======================================================================
// 3. ITA / OIT (O1–O41) PORTAL SCHEMA
// ======================================================================

// Main ITA Topics Table (e.g., O1, O2, ..., O41)
export const ita = pgTable("ita", {
  itaCode: varchar("ita_code", { length: 20 }).primaryKey(),
  title: jsonb("title").$type<LocalizedText>().notNull(),
});

// Fiscal Year / Category Records Table
export const itaYear = pgTable(
  "ita_year",
  {
    id: serial("id").primaryKey(),
    itaCode: varchar("ita_code", { length: 20 })
      .references(() => ita.itaCode, { onDelete: "cascade" })
      .notNull(),
    year: integer("year").notNull(), // e.g., 2026 / 2569
    title: jsonb("title").$type<LocalizedText>().notNull(),
    documentType: text("document_type", { enum: ["upload", "external_url"] }).notNull(),
    documentUrl: text("document_url").notNull(),
    fileKey: text("file_key"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    codeYearIdx: uniqueIndex("ita_year_code_year_idx").on(table.itaCode, table.year),
    yearIdx: index("ita_year_year_idx").on(table.year),
  })
);

// Attachments & Sub-documents Table
export const itaDocuments = pgTable(
  "ita_documents",
  {
    id: serial("id").primaryKey(),
    itaYearId: integer("ita_year_id")
      .references(() => itaYear.id, { onDelete: "cascade" })
      .notNull(),
    title: jsonb("title").$type<LocalizedText>().notNull(),
    documentType: text("document_type", { enum: ["upload", "external_url"] }).notNull(),
    documentUrl: text("document_url").notNull(),
    fileKey: text("file_key"),
    fileSize: integer("file_size"),
    fileType: text("file_type"),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    yearIdIdx: index("ita_docs_year_id_idx").on(table.itaYearId),
    sortOrderIdx: index("ita_docs_sort_order_idx").on(table.sortOrder),
  })
);

// Relations for ITA Portal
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

// ======================================================================
// 4. E-APPROVAL SYSTEM SCHEMA
// ======================================================================

// Workflow Approval Templates
export const approvalTemplates = pgTable(
  "approval_templates",
  {
    id: serial("id").primaryKey(),
    code: varchar("code", { length: 50 }).notNull(),
    name: jsonb("name").$type<LocalizedText>().notNull(),
    description: jsonb("description").$type<LocalizedText>(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    codeIdx: uniqueIndex("approval_templates_code_idx").on(table.code),
    activeIdx: index("approval_templates_active_idx").on(table.isActive),
  })
);

// Template Step Sequence Definitions
export const approvalTemplateSteps = pgTable(
  "approval_template_steps",
  {
    id: serial("id").primaryKey(),
    templateId: integer("template_id")
      .references(() => approvalTemplates.id, { onDelete: "cascade" })
      .notNull(),
    stepOrder: integer("step_order").notNull(),
    stepName: jsonb("step_name").$type<LocalizedText>().notNull(),
    approverRoleId: varchar("approver_role_id", { length: 50 }),
    approverUserId: text("approver_user_id"),
    isRequired: boolean("is_required").default(true).notNull(),
  },
  (table) => ({
    templateStepIdx: index("approval_tmpl_step_order_idx").on(
      table.templateId,
      table.stepOrder
    ),
  })
);

// Active Document Instances
export const approvalDocuments = pgTable(
  "approval_documents",
  {
    id: serial("id").primaryKey(),
    documentNumber: varchar("document_number", { length: 100 }).notNull(),
    templateId: integer("template_id").references(() => approvalTemplates.id, {
      onDelete: "set null",
    }),
    requesterId: text("requester_id").notNull(),
    title: jsonb("title").$type<LocalizedText>().notNull(),
    description: jsonb("description").$type<LocalizedText>(),
    status: varchar("status", { length: 20 })
      .$type<ApprovalStatus>()
      .default("draft")
      .notNull(),
    currentStepOrder: integer("current_step_order").default(1).notNull(),
    attachments: jsonb("attachments")
      .default([])
      .$type<
        Array<{
          fileName: string;
          fileUrl: string;
          fileSize: number;
          fileKey?: string;
        }>
      >()
      .notNull(),
    submittedAt: timestamp("submitted_at"),
    completedAt: timestamp("completed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    docNumIdx: uniqueIndex("approval_docs_number_idx").on(table.documentNumber),
    requesterIdx: index("approval_docs_requester_idx").on(table.requesterId),
    statusIdx: index("approval_docs_status_idx").on(table.status),
  })
);

// Active Step Execution
export const approvalSteps = pgTable(
  "approval_steps",
  {
    id: serial("id").primaryKey(),
    documentId: integer("document_id")
      .references(() => approvalDocuments.id, { onDelete: "cascade" })
      .notNull(),
    stepOrder: integer("step_order").notNull(),
    stepName: jsonb("step_name").$type<LocalizedText>().notNull(),
    approverUserId: text("approver_user_id").notNull(),
    status: varchar("status", { length: 20 })
      .$type<StepStatus>()
      .default("pending")
      .notNull(),
    remarks: text("remarks"),
    signatureUrl: text("signature_url"),
    actionTakenAt: timestamp("action_taken_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    docStepIdx: uniqueIndex("approval_doc_step_order_idx").on(
      table.documentId,
      table.stepOrder
    ),
    approverIdx: index("approval_steps_approver_idx").on(table.approverUserId),
  })
);

// e-Approval Relations
export const approvalTemplatesRelations = relations(
  approvalTemplates,
  ({ many }) => ({
    steps: many(approvalTemplateSteps),
    documents: many(approvalDocuments),
  })
);

export const approvalTemplateStepsRelations = relations(
  approvalTemplateSteps,
  ({ one }) => ({
    template: one(approvalTemplates, {
      fields: [approvalTemplateSteps.templateId],
      references: [approvalTemplates.id],
    }),
  })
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
  })
);

export const approvalStepsRelations = relations(approvalSteps, ({ one }) => ({
  document: one(approvalDocuments, {
    fields: [approvalSteps.documentId],
    references: [approvalDocuments.id],
  }),
}));

// ======================================================================
// 5. SYSTEM AUDIT & COMPLIANCE LOGS
// ======================================================================

// Unified System Audit Log Table
export const sysAuditLogs = pgTable(
  "sys_audit_logs",
  {
    id: serial("id").primaryKey(),
    module: varchar("module", { length: 50 }).notNull(), // e.g., 'E_APPROVAL', 'ITA', 'DYNAMIC_PAGE', 'NAVIGATION'
    action: varchar("action", { length: 50 }).notNull(), // e.g., 'CREATE', 'UPDATE', 'DELETE', 'APPROVE', 'REJECT'
    entityId: varchar("entity_id", { length: 100 }), // ID of the target resource
    actorUserId: text("actor_user_id").notNull(), // User who executed the action
    
    // Detailed change tracking
    oldValues: jsonb("old_values"),
    newValues: jsonb("new_values"),
    metadata: jsonb("metadata").$type<Record<string, any>>(),
    
    // Request security context
    ipAddress: varchar("ip_address", { length: 45 }),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    moduleActionIdx: index("sys_audit_module_action_idx").on(table.module, table.action),
    actorIdx: index("sys_audit_actor_idx").on(table.actorUserId),
    createdAtIdx: index("sys_audit_created_at_idx").on(table.createdAt),
  })
);

// Specialized Audit Log for e-Approval Workflows
export const approvalAuditLogs = pgTable(
  "approval_audit_logs",
  {
    id: serial("id").primaryKey(),
    documentId: integer("document_id")
      .references(() => approvalDocuments.id, { onDelete: "cascade" })
      .notNull(),
    actorUserId: text("actor_user_id").notNull(),
    action: varchar("action", { length: 50 }).notNull(), // 'SUBMITTED', 'APPROVED', 'REJECTED', 'CANCELED'
    comment: text("comment"),
    ipAddress: varchar("ip_address", { length: 45 }),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    docAuditIdx: index("approval_audit_doc_id_idx").on(table.documentId),
  })
);

export const approvalAuditLogsRelations = relations(
  approvalAuditLogs,
  ({ one }) => ({
    document: one(approvalDocuments, {
      fields: [approvalAuditLogs.documentId],
      references: [approvalDocuments.id],
    }),
  })
);

```

---

### **Optimized Helper Function for Audit Logging**

```typescript
import { db } from "@/db";
import { sysAuditLogs } from "@/db/schema";

export async function logAuditEvent(params: {
  module: "E_APPROVAL" | "ITA" | "DYNAMIC_PAGE" | "NAVIGATION";
  action: "CREATE" | "UPDATE" | "DELETE" | "APPROVE" | "REJECT" | "SUBMIT";
  actorUserId: string;
  entityId?: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}) {
  await db.insert(sysAuditLogs).values({
    module: params.module,
    action: params.action,
    actorUserId: params.actorUserId,
    entityId: params.entityId,
    oldValues: params.oldValues,
    newValues: params.newValues,
    metadata: params.metadata,
    ipAddress: params.ipAddress,
    userAgent: params.userAgent,
  });
}

```