# 📋 SCHEMA.md — Database Schema Reference

**Project:** OpenITA — Thai Subdistrict Administrative Organization (อบต.) web portal & ITA/OIT disclosure platform

**Stack:** PostgreSQL · Drizzle ORM (`postgres.js` driver) · Better Auth (Drizzle adapter)

This document is the **single source of truth for the database schema**. It mirrors
`src/db/schema/*.ts` table-for-table. If the two ever disagree, the code wins —
update this file (see [Maintenance](#6-maintenance)).

---

## 1. Overview

The schema is split into seven modules under `src/db/schema/`, each covering one concern:

| Module | Tables | Purpose |
| --- | --- | --- |
| `auth-schema.ts` | `users`, `sessions`, `accounts`, `verifications` | Better Auth engine tables (Drizzle adapter, `usePlural: true`) |
| `content.ts` | `posts`, `procurement_notices`, `archive_reports`, `e_services`, `corporate_content` | Domain content entities (news, e-GP, e-services, corporate homepage) |
| `ita.ts` | `ita`, `ita_year`, `ita_documents` | ITA/OIT portal (O1–O41) topics, per-year disclosures, attachments (`refactorCode/schema.md` §3) |
| `settings.ts` | `web_config` | Single-row org configuration (theme + site config) |
| `navigation.ts` | `sys_navigation`, `dynamic_pages` | Dynamic nav tree + Craft.js layout pages (`refactorCode/schema.md` §1–§2) |
| `org-chart.ts` | `org_chart_nodes` | Organizational chart node tree rendered with React Flow (`/org-chart`, ITA O1) |
| `pages.ts` | `pages` | Tiptap rich-text pages — bilingual `editor.getJSON()` JSONB (`refactorCode/tiptap.md`) |
| `theme-settings.ts` | `theme_settings` | Named switchable theme configs (colors, typography, component variants) in one JSONB (`refactorCode/theme-settings.md`) |
| `approval.ts` | `approval_templates`, `approval_template_steps`, `approval_documents`, `approval_steps`, `sys_audit_logs`, `approval_audit_logs` | e-Approval workflow + unified system audit (`refactorCode/schema.md` §4–§5) |
| `relations.ts` | — | Centralized Drizzle `relations()` for all tables |

`src/db/schema/index.ts` is the **unified barrel export** (re-exports every module);
consumers may import from it (`import { itaDocuments } from "@/db/schema"`) or from the
individual modules (e.g. `@/db/schema/content`). `src/db/index.ts` builds the drizzle
instance with `import * as schema from "./schema"`, which wires `db.query.*` for every
table (24 tables).

### 1.1 Conventions

* **Localized fields** are `jsonb` columns typed with `$type<LocalizedText>()`
  (`{ th: string; en: string }`). Never add `title_th` / `title_en` columns.
* **Enums** are `text` columns with inline **CHECK constraints** (via the Drizzle
  `enum: [...]` option), not PostgreSQL enum types — adding a value is a plain
  column-constraint change.
* **Audit columns**: every table carries `created_at timestamp default now() not null`
  and `updated_at timestamp default now() $onUpdate(...) not null`.
* **Single-org** (Community Edition): no org/tenant key anywhere; `web_config` and
  `corporate_content` are single fixed rows.
* **Primary keys**: auth tables use `uuid` with
  `pg_catalog.gen_random_uuid()`; content tables use stable human-readable `text`
  ids (`"doc-01"`, `"news-01"`, `"egp-01"`, `"es-01"`, `"ita-2569"`); the
  `navigation.ts` / `approval.ts` tables use `serial` ids per
  `refactorCode/schema.md`.
* **Fiscal years** are Buddhist Era (e.g. `2569` = CE 2026).

### 1.2 Domain model

The domain shapes live in `src/types/open-ita.ts` (`LocalizedText`, `NewsItem`,
`ProcurementNotice`, `ArchiveReport`, `EService`, `WebConfig`, `ThemeConfig`,
`SiteConfig`, `CorporateContent`, `ItaPostContent`, …). The ITA portal's
presentation types (`ItaIndicator`, `ItaDocument`, `ItaGroup`, `ItaStatus`,
`ItaCategory`) are built on the drizzle-inferred row types in
`src/types/ita.ts` (`$inferSelect` from `src/db/schema/ita.ts`). The dashboard
fields (`group` / `status` / `score`) are stored on `ita_year` and read back;
derived values only fill in when a record is missing them. JSONB columns are
typed with `$type<…>()` so a row maps 1:1 onto those types.

---

## 2. Table Reference

### 2.1 `users` — auth-schema.ts

Better Auth user table (extended with RBAC fields).

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `uuid` | PK, default `gen_random_uuid()` |
| `name` | `text` | not null |
| `email` | `text` | not null, **unique** |
| `emailVerified` | `boolean` | default `false`, not null |
| `image` | `text` | |
| `username` | `text` | unique |
| `displayUsername` | `text` | |
| `role` | `text` | RBAC role — `officer` / `director` / `itaCoordinator` / `superAdmin` |
| `banned` | `boolean` | default `false` |
| `banReason` | `text` | |
| `banExpires` | `timestamp` | |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

### 2.2 `sessions` — auth-schema.ts

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `uuid` | PK, default `gen_random_uuid()` |
| `expiresAt` | `timestamp` | not null |
| `token` | `text` | not null, **unique** |
| `ipAddress` | `text` | |
| `userAgent` | `text` | |
| `userId` | `uuid` | not null, FK → `users.id`, `onDelete: cascade` |
| `impersonatedBy` | `text` | |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Indexes: `sessions_userId_idx` (`user_id`).

### 2.3 `accounts` — auth-schema.ts

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `uuid` | PK, default `gen_random_uuid()` |
| `accountId` | `text` | not null |
| `providerId` | `text` | not null (e.g. `credential`, `google`) |
| `userId` | `uuid` | not null, FK → `users.id`, `onDelete: cascade` |
| `accessToken` / `refreshToken` / `idToken` | `text` | OAuth tokens |
| `accessTokenExpiresAt` / `refreshTokenExpiresAt` | `timestamp` | |
| `scope` | `text` | |
| `password` | `text` | hashed password (email+password sign-in) |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Indexes: `accounts_userId_idx` (`user_id`).

### 2.4 `verifications` — auth-schema.ts

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `uuid` | PK, default `gen_random_uuid()` |
| `identifier` | `text` | not null |
| `value` | `text` | not null |
| `expiresAt` | `timestamp` | not null |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Indexes: `verifications_identifier_idx` (`identifier`).

---

### 2.5 `ita` — ita.ts

Main ITA topics table (e.g. O1, O2, …, O41) — `refactorCode/schema.md` §3.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `itaCode` | `varchar(20)` | PK, e.g. `"O1"` … `"O41"` |
| `title` | `jsonb` | `$type<LocalizedText>()`, not null |

### 2.6 `ita_year` — ita.ts

Fiscal-year disclosure records — one per (topic, year); `(ita_code, year)` unique.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `serial` | PK |
| `itaCode` | `varchar(20)` | FK → `ita.ita_code`, `onDelete: cascade`, not null |
| `year` | `integer` | e.g. 2026 / 2569, not null |
| `title` | `jsonb` | `$type<LocalizedText>()`, not null |
| `documentType` | `text` | CHECK `upload` \| `external_url`, not null |
| `documentUrl` | `text` | not null |
| `fileKey` | `text` | |
| `group` | `text` | CHECK `basic` \| `procurement` \| `hr` \| `integrity` — progress band, seeded from the mock dataset; nullable (falls back to code-derived) |
| `status` | `text` | CHECK `published` \| `preparing` \| `pending` — disclosure readiness, nullable (falls back to derived) |
| `score` | `integer` | 0–100 disclosure completeness, nullable (falls back to 100 when a year record exists) |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

The `group` / `status` / `score` columns store **real dashboard progress**: the
ITA dashboard (`getIndicators`) reads the latest year record's stored values
instead of deriving them, so admin edits to these columns (via
`saveItaYearDocument` / the `/admin/ita-years` editor) show up immediately.
`src/db/seed/ita.ts` backfills them from `mockIndicators` on every seed run.

Indexes: `ita_year_code_year_idx` (unique, `ita_code` + `year`), `ita_year_year_idx`.

### 2.7 `ita_documents` — ita.ts

Attachment / sub-document rows under an `ita_year` record.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `serial` | PK |
| `itaYearId` | `integer` | FK → `ita_year.id`, `onDelete: cascade`, not null |
| `title` | `jsonb` | `$type<LocalizedText>()`, not null |
| `documentType` | `text` | CHECK `upload` \| `external_url`, not null |
| `documentUrl` | `text` | not null |
| `fileKey` | `text` | |
| `fileSize` | `integer` | |
| `fileType` | `text` | |
| `sortOrder` | `integer` | default `0`, not null |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Indexes: `ita_docs_year_id_idx`, `ita_docs_sort_order_idx`.

### 2.16 `sys_navigation` — navigation.ts

Self-referencing, multi-level header/footer menu entries (localized titles).

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `serial` | PK |
| `parentId` | `integer` | self-ref FK → `sys_navigation.id` (null = root) |
| `navTitle` | `jsonb` | `$type<LocalizedText>()`, not null |
| `icon` | `varchar(100)` | Lucide icon key for the bottom nav (`src/lib/nav-icons.ts`) |
| `internalUrl` | `varchar(255)` | |
| `externalUrl` | `varchar(500)` | |
| `target` | `varchar(10)` | `_self` \| `_blank`, default `_self`, not null |
| `sortOrder` | `integer` | default `0`, not null |
| `isActive` | `boolean` | default `true`, not null |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Indexes: `sys_nav_parent_id_idx`, `sys_nav_sort_order_idx`. Relation:
`sysNavigationRelations` (`parent` / `children`, `relationName: "nav_hierarchy"`).

### 2.17 `dynamic_pages` — navigation.ts

One row per page `slug`; Craft.js layout tree with typed block fallback.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `serial` | PK |
| `slug` | `varchar(255)` | not null, **unique** (`dynamic_pages_slug_idx`) |
| `title` | `jsonb` | `$type<LocalizedText>()`, not null |
| `metaDescription` | `jsonb` | `$type<LocalizedText>()` |
| `layoutNodes` | `jsonb` | `$type<CraftSerializedNodes>()`, not null |
| `contentBlocks` | `jsonb` | `$type<DynamicBlock[]>()`, default `[]`, not null |
| `isPublished` | `boolean` | default `true`, not null |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Indexes: `dynamic_pages_slug_idx` (unique), `dynamic_pages_published_idx`.

### 2.18 `approval_templates` — approval.ts

Reusable workflow definitions (unique `code` + ordered steps).

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `serial` | PK |
| `code` | `varchar(50)` | not null, **unique** (`approval_templates_code_idx`) |
| `name` | `jsonb` | `$type<LocalizedText>()`, not null |
| `description` | `jsonb` | `$type<LocalizedText>()` |
| `isActive` | `boolean` | default `true`, not null |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Indexes: `approval_templates_code_idx` (unique), `approval_templates_active_idx`.

### 2.19 `approval_template_steps` — approval.ts

Step sequence of a template (ordered by `stepOrder`); approver bound by role or user.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `serial` | PK |
| `templateId` | `integer` | FK → `approval_templates.id`, `onDelete: cascade`, not null |
| `stepOrder` | `integer` | not null |
| `stepName` | `jsonb` | `$type<LocalizedText>()`, not null |
| `approverRoleId` | `varchar(50)` | role-bound step (either/or with `approverUserId`) |
| `approverUserId` | `text` | user-bound step |
| `isRequired` | `boolean` | default `true`, not null |

Index: `approval_tmpl_step_order_idx` (`template_id`, `step_order`).

### 2.20 `approval_documents` — approval.ts

Live document instances running through a template. Carries the e-Saraban
fields (`docs/e-sarabun.md` §1): `document_category` separates internal
approvals from official / circular correspondence, and `saraban_metadata`
holds the e-CMS 2.0 exchange payload (speed/secrecy classes, agency codes,
message id) for inter-agency letter exchange.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `serial` | PK |
| `documentNumber` | `varchar(100)` | not null, **unique** (`approval_docs_number_idx`) |
| `documentCategory` | `varchar(50)` | `$type<DocumentCategory>`: `internal_approval` \| `official_letter` \| `circular_letter`, default `internal_approval`, not null |
| `templateId` | `integer` | FK → `approval_templates.id`, `onDelete: set null` |
| `requesterId` | `text` | not null |
| `title` | `jsonb` | `$type<LocalizedText>()`, not null |
| `description` | `jsonb` | `$type<LocalizedText>()` |
| `status` | `varchar(20)` | `$type<ApprovalStatus>`: `draft` \| `pending` \| `approved` \| `rejected` \| `canceled`, default `draft`, not null |
| `currentStepOrder` | `integer` | default `1`, not null |
| `sarabanMetadata` | `jsonb` | `$type<SarabanMetadata>()` — `{ speedClass, secretClass, senderAgencyCode, receiverAgencyCode, ecmsMessageId }` |
| `attachments` | `jsonb` | `$type<ApprovalAttachment[]>()`, default `[]`, not null |
| `submittedAt` / `completedAt` | `timestamp` | nullable lifecycle markers |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Indexes: `approval_docs_number_idx` (unique), `approval_docs_requester_idx`,
`approval_docs_status_idx`, `approval_docs_category_idx` (`document_category`).

### 2.21 `approval_steps` — approval.ts

Per-step execution of an approval document.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `serial` | PK |
| `documentId` | `integer` | FK → `approval_documents.id`, `onDelete: cascade`, not null |
| `stepOrder` | `integer` | not null, unique per document (`approval_doc_step_order_idx`) |
| `stepName` | `jsonb` | `$type<LocalizedText>()`, not null |
| `approverUserId` | `text` | not null |
| `status` | `varchar(20)` | `$type<StepStatus>`: `pending` \| `approved` \| `rejected` \| `skipped`, default `pending`, not null |
| `remarks` | `text` | nullable — ข้อคิดเห็น / คำสั่งการ |
| `signatureUrl` | `text` | nullable — digital signature image |
| `digitalSignatureHash` | `text` | nullable — PKI certificate hash for legal verification (พ.ร.บ. ปฏิบัติราชการทางอิเล็กทรอนิกส์ 2565, `docs/e-sarabun.md` §1) |
| `actionTakenAt` | `timestamp` | nullable |
| `createdAt` | `timestamp` | not null |

Indexes: `approval_doc_step_order_idx` (unique), `approval_steps_approver_idx`.

### 2.22 `sys_audit_logs` — approval.ts

Unified, immutable compliance trail across modules (helper: `src/lib/audit.ts`).

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `serial` | PK |
| `module` | `varchar(50)` | `E_APPROVAL` \| `ITA` \| `DYNAMIC_PAGE` \| `NAVIGATION` \| `THEME` \| `E_SERVICE` \| `USER_ADMIN` \| `ORG_CHART`, not null |
| `action` | `varchar(50)` | `CREATE` \| `UPDATE` \| `DELETE` \| `APPROVE` \| `REJECT` \| `SUBMIT`, not null |
| `entityId` | `varchar(100)` | ID of the target resource |
| `actorUserId` | `text` | not null |
| `oldValues` / `newValues` | `jsonb` | change tracking |
| `metadata` | `jsonb` | `$type<Record<string, unknown>>()` |
| `ipAddress` | `varchar(45)` | |
| `userAgent` | `text` | |
| `createdAt` | `timestamp` | not null |

Indexes: `sys_audit_module_action_idx`, `sys_audit_actor_idx`, `sys_audit_created_at_idx`.

### 2.23 `approval_audit_logs` — approval.ts

Specialized event log per approval document.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `serial` | PK |
| `documentId` | `integer` | FK → `approval_documents.id`, `onDelete: cascade`, not null |
| `actorUserId` | `text` | not null |
| `action` | `varchar(50)` | `SUBMITTED` \| `APPROVED` \| `REJECTED` \| `CANCELED`, not null |
| `comment` | `text` | |
| `metadata` | `jsonb` | `$type<Record<string, unknown>>()` — e.g. `{ stepOrder, hasDigitalSignature }` |
| `ipAddress` | `varchar(45)` | |
| `userAgent` | `text` | |
| `createdAt` | `timestamp` | not null |

Index: `approval_audit_doc_id_idx` (`document_id`).

### 2.8 `posts` — content.ts

News / announcements / job postings / events (maps to `NewsItem`).

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `text` | PK, e.g. `"news-01"` |
| `itaId` | `text` | optional O-code the post is linked to (indicator disclosure body) |
| `title` | `jsonb` | `$type<LocalizedText>()`, not null |
| `excerpt` | `jsonb` | `$type<LocalizedText>()`, not null |
| `body` | `jsonb` | `$type<LocalizedText>()`, not null — paragraphs separated by blank lines |
| `category` | `jsonb` | `$type<LocalizedText>()`, not null — free-form; `th` is the canonical key |
| `publishDate` | `date` | not null |
| `fileUrl` / `fileSize` | `text` | optional attachment (e.g. job-posting PDF) |
| `media` | `jsonb` | `$type<NewsItem["media"]>()` — `coverImage`, `images[]`, `videoUrl`, `youtubeId` |
| `jobMeta` | `jsonb` | `$type<NewsItem["jobMeta"]>()` — marks the item as a job announcement |
| `content` | `jsonb` | `$type<ItaPostContent>()` — bilingual Tiptap/ProseMirror body + `components[]` checklist |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Indexes: `posts_publish_date_idx`.

### 2.8 `procurement_notices` — content.ts

e-GP procurement announcements (homepage Main Content + `/e-gp` hub).

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `text` | PK, e.g. `"egp-01"` |
| `title` | `jsonb` | `$type<LocalizedText>()`, not null |
| `refNo` | `jsonb` | `$type<LocalizedText>()`, not null — e.g. `"ฉ. 12/2569"` |
| `method` | `jsonb` | `$type<LocalizedText>()`, not null |
| `department` | `jsonb` | `$type<LocalizedText>()`, not null |
| `budget` | `jsonb` | `$type<LocalizedText>()`, not null |
| `description` | `jsonb` | `$type<LocalizedText>()`, not null |
| `publishDate` | `date` | not null |
| `deadline` | `date` | bid submission deadline, optional |
| `fileUrl` / `fileSize` | `text` | not null |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Indexes: `procurement_notices_publish_date_idx`.

### 2.9 `archive_reports` — content.ts

Annual ITA assessment reports, one per Buddhist Era fiscal year.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `text` | PK, e.g. `"ita-2569"` |
| `fiscalYear` | `integer` | not null, **unique index** |
| `title` | `jsonb` | `$type<LocalizedText>()`, not null |
| `fileUrl` / `fileSize` | `text` | not null |
| `publishDate` | `date` | not null |
| `score` | `numeric(5,2)` | not null, `mode: "number"` — 0–100 transparency score |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Indexes: `archive_reports_fiscal_year_idx` (unique).

### 2.10 `e_services` — content.ts

LAO e-services module (`/eservices`).

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `text` | PK, e.g. `"es-01"` |
| `slug` | `text` | not null, **unique** — drives `/eservices/[slug]` |
| `code` | `text` | External service code, e.g. `"ES-01"`, `"O28"` (`e-services.md` §2) |
| `icon` | `text` | Icon key shown on cards / previews (e.g. lucide icon name) |
| `serviceUrl` | `text` | Direct URL to the real e-service system (required for ITA O28), **not null** |
| `manualUrl` | `text` | URL to the usage manual / guide page (required for ITA O28) |
| `isActive` | `boolean` | default `true`, not null — hide without deleting |
| `sortOrder` | `integer` | default `0`, not null — manual ordering in listings |
| `title` | `jsonb` | `$type<LocalizedText>()`, not null |
| `shortDesc` | `jsonb` | `$type<LocalizedText>()`, not null |
| `description` | `jsonb` | `$type<LocalizedText>()`, not null |
| `category` | `text` | CHECK `citizen` \| `business` \| `tracking` (`EServiceCategory`), not null |
| `status` | `text` | CHECK `online` \| `inperson` \| `hybrid` (`EServiceStatus`), not null |
| `audience` | `jsonb` | `$type<LocalizedText>()`, not null |
| `fees` | `jsonb` | `$type<LocalizedText>()`, not null |
| `processingTime` | `jsonb` | `$type<LocalizedText>()`, not null |
| `prerequisites` | `jsonb` | `$type<LocalizedText[]>()`, not null |
| `steps` | `jsonb` | `$type<EServiceStep[]>()`, not null |
| `documents` | `jsonb` | `$type<LocalizedText[]>()`, not null |
| `thaId` | `boolean` | default `true`, not null — ThaID national digital ID support |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Indexes: `e_services_category_idx`.

### 2.26 `e_service_stats` — content.ts

Per-month e-service usage counters — **separate from website visit statistics**
(ITA/OIT §3.4: "ห้ามนำสถิติการเข้าชมเว็บหรือสถิติการรับส่งหนังสือมาใช้แทน").
One row per e-service per calendar month; `clickCount` counts the
"เข้าสู่ระบบ" (access) button presses and `manualCount` counts manual (คู่มือ)
opens — the two ITA O28 links. Recorded client-side via
`POST /api/eservices/[slug]/track` (§4.2b) and rolled up in
`/admin/eservices/statistics` (monthly + quarterly views).

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `serial` | PK |
| `serviceId` | `text` | FK → `e_services.id`, **not null**, `ON DELETE CASCADE` |
| `year` | `integer` | Calendar year of the period, e.g. `2026`, not null |
| `month` | `integer` | Calendar month 1–12, not null |
| `clickCount` | `integer` | default `0`, not null — "เข้าสู่ระบบ" (access) presses |
| `manualCount` | `integer` | default `0`, not null — manual (คู่มือ) opens |
| `updatedAt` | `timestamp` | audit column (`$onUpdate`) |

Unique index `e_service_stats_service_period_idx` on `(service_id, year, month)`
(one row per service per month — the track endpoint upserts on it); index
`e_service_stats_period_idx` on `(year, month)` for the report queries.

### 2.24 `pages` — pages.ts

Tiptap rich-text pages (`refactorCode/tiptap.md`) — one editable page per slug, body stored as bilingual Tiptap/ProseMirror JSON.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `serial` | PK |
| `slug` | `varchar(255)` | not null, **unique** — drives the public URL |
| `title` | `jsonb` | `$type<LocalizedText>()`, not null |
| `content` | `jsonb` | `$type<LocalizedTiptapContent>()` — `{ th, en }` of `editor.getJSON()` output, not null |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Index: `pages_slug_unique` (unique).

### 2.25 `theme_settings` — theme-settings.ts

Named switchable theme configurations (`refactorCode/theme-settings.md`) — one row per `theme_key`, full payload in a JSONB `config`.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `serial` | PK |
| `themeKey` | `varchar(100)` | default `"default"`, not null, **unique** — e.g. `"default"`, `"festival_theme"` |
| `config` | `jsonb` | `$type<ThemeSettingsConfig>()` — `{ themeName, isDarkModeEnabled, lightColors, darkColors?, typography, components, customCss? }`, not null |
| `isActive` | `boolean` | default `true`, not null |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

The row with `is_active = true` is the site's live theme: the root layout
reads it via `getActiveThemeSettings()` (`src/lib/data-service.ts`) and
renders its `config` as CSS custom properties through
`themeSettingsToCss()` (`src/lib/theme-engine.ts`) — colors, radius, font
families, base font size, component-variant variables and `customCss`.
Tokens the spec palette does not define (`--muted-foreground`, `--gold`,
`--navy`, …) keep the `globals.css` defaults. Switch themes with
`setActiveTheme(themeKey)` (`src/app/actions/theme-actions.ts`, admin-only,
audit-logged) or by flipping `is_active` directly.

### 2.27 `org_chart_nodes` — org-chart.ts

Organizational chart node tree (ITA O1) — one row per chart node, rendered
by React Flow (`@xyflow/react`) on the public `/org-chart` page and edited
at `/admin/org-chart`. The hierarchy is a `parent_id` pointer (no DB-level
self-FK, mirroring `sys_navigation`); cycles are rejected by the API
(`/api/org-chart/[id]` walks the ancestor chain) and deleting a node removes
its whole subtree at the application layer.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `serial` | PK |
| `parentId` | `integer` | hierarchy pointer — null = root (no DB FK, see above) |
| `name` | `jsonb` | `$type<LocalizedText>()`, not null |
| `role` | `jsonb` | `$type<LocalizedText>()`, not null — position title |
| `positionX` / `positionY` | `double precision` | default `0`, not null — React Flow canvas coordinates (drag-and-drop layout persists) |
| `sortOrder` | `integer` | default `0`, not null — sibling order, **renumbered left-to-right by `position_x` whenever a node's position or parent changes** (drag-to-reorder persists this way); renumbered after deletes too |
| `imageUrl` | `text` | optional node photo (executive portrait) — uploaded through the `/api/covers` pipeline and shown on the node card |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Index: `org_chart_parent_id_idx` (`parent_id`). Relation:
`orgChartNodesRelations` (`parent` / `children`, `relationName: "org_chart_hierarchy"`).

### 2.28 `media_files` — files.ts

Upload metadata registry (`docs/update/1.md` §2) — one row per file stored
through the upload endpoints. Files themselves live in the runtime storage
dir (`public/uploads/`), served back by `/api/covers/[name]`; this table makes
the uploads auditable (who uploaded what, when, for which category) without
scanning disk. Written best-effort by `POST /api/covers` (a failed insert
never breaks the upload; demo mode without a database skips it entirely).
No foreign keys — storage is external.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `serial` | PK |
| `fileKey` | `text` | not null, **unique** — storage key (e.g. cover slug) |
| `fileName` | `varchar(255)` | not null — original display name |
| `fileUrl` | `text` | not null — public URL (`/api/covers/...`) |
| `fileSize` | `integer` | not null — bytes |
| `fileType` | `varchar(100)` | not null — MIME type (`image/webp`, `application/pdf`, …) |
| `category` | `text` | CHECK `oit_evidence` \| `news_gallery` \| `procurement` \| `media`, default `media`, not null |
| `uploadedBy` | `text` | nullable — uploading user id |
| `createdAt` | `timestamp` | audit column |

### 2.29 `generated_pdf_logs` — files.ts

On-demand PDF report audit trail (`docs/update/1.md` §3) — one row per PDF
generated by `GET /api/reports/ita-pdf`, so every produced report (type +
fiscal year + generating URL + timestamp) is recorded. Append-only, no FKs.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `serial` | PK |
| `reportType` | `varchar(50)` | not null — `oit_summary` \| `eit_receipt` |
| `fiscalYear` | `integer` | not null — e.g. 2569 |
| `pdfUrl` | `text` | not null — self URL that generated the report |
| `generatedAt` | `timestamp` | default `now()`, not null |

### 2.11 `corporate_content` — content.ts

Corporate homepage bundle (Theme Engine Phase 4) — single fixed row.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `text` | PK, default `"default"` — singleton |
| `content` | `jsonb` | `$type<CorporateContent>()`, not null — `{ features, testimonials, pricing }` |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

---

### 2.15 `web_config` — settings.ts

Single fixed org-configuration row (`id = "default"`, matches `WEB_CONFIG_ID` in
`src/lib/config.ts`).

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `text` | PK, default `"default"` — singleton |
| `egpId` | `text` | not null, **unique index** — agency id in the national e-GP system |
| `orgType` | `text` | CHECK `government` \| `corporate` (`OrgType`), default `government`, not null |
| `theme` | `jsonb` | `$type<ThemeConfig \| null>()` — active theme; `null` → globals.css defaults |
| `siteConfig` | `jsonb` | `$type<SiteConfig \| null>()` — admin-editable overrides; `null` → `DEFAULT_SITE_CONFIG` |
| `themeVersion` | `integer` | default `0`, not null — bumped on every editor publish |
| `publishedAt` | `timestamp` | `withTimezone` — last theme publish |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Indexes: `web_config_egp_id_idx` (unique).

---

## 3. Relations (`relations.ts`)

Centralized on purpose: `relations()` callbacks run eagerly at module evaluation,
so defining them inside the owning modules would hit circular-import TDZ errors
(`auth-schema.ts` / `content.ts` reference each other's tables for FKs). The FK
`references(() => …)` callbacks stay lazy in their owning modules.

```text
users ─┬─ many sessions
       ├─ many accounts
       ├─ many itaDocuments        (docCreator:   createdById)
       ├─ many itaDocuments        (docApprover:  approvedById)
       ├─ many itaDocumentVersions (uploadedById)
       └─ many auditLogs           (userId)

sessions / accounts ── one users

itaDocuments ── one users  (docCreator:  createdById)
             ├─ one users  (docApprover: approvedById)
             ├─ many itaDocumentVersions
             └─ many auditLogs

itaDocumentVersions ── one itaDocuments · one users (uploadedBy)

auditLogs ── one users · one itaDocuments

sysNavigation ── one parent (self) · many children (self)   [relationName: nav_hierarchy]

approvalTemplates ── many approvalTemplateSteps · many approvalDocuments

approvalTemplateSteps ── one approvalTemplates

approvalDocuments ── one approvalTemplates · many approvalSteps · many approvalAuditLogs

approvalSteps ── one approvalDocuments

approvalAuditLogs ── one approvalDocuments

orgChartNodes ── one parent (self) · many children (self)   [relationName: org_chart_hierarchy]
```

---

## 4. Data Access Layer

All data operations pass through **`src/lib/data-service.ts`** — UI components
never import the mock dataset directly.

### 4.1 Demo mode vs database

* `SITE_CONFIG.isDemoMode` (`DEMO_MODE` env, default `true`) selects between the
  bundled mock dataset and real DB queries.
* Accessors are **DB-first**: with `DATABASE_URL` set they query the table and, if
  rows exist, return them; otherwise they fall back to the mock dataset (demo mode)
  or an empty array (production with an empty DB).
* All DB imports are **lazy** (`await import(...)`) and guarded by `DATABASE_URL`,
  so the static build (no DB) never opens a socket. `src/db/index.ts` exports a
  lazy `getDb()` with the same property.

### 4.2 Accessor → table mapping

| Accessor(s) | Table | Notes |
| --- | --- | --- |
| `getDocuments`, `getDocumentByCode`, `getRelatedDocuments`, `getRecentDocuments` | `ita_documents` ⋈ `ita_year` | disclosure attachments joined to their year records |
| `getIndicators` | `ita` ⋈ `ita_year` | topics with progress (`group` / `status` / `score`) read from the latest year record, falling back to derived defaults |
| `getNews`, `getNewsById`, `getRelatedNews` | `posts` | ordered by `publish_date desc` |
| `getGalleryAlbums` | `posts` | rows with `media.coverImage` |
| `getJobOpenings` | `posts` | rows with `jobMeta` |
| `getPostByItaId`, `publishItaPost` | `posts` | keyed on `ita_id` (upsert) |
| `getItaComponentProgress` | `posts` | derived from `content.components` |
| `getProcurementNotices`, `getProcurementNoticeById`, `getRelatedProcurementNotices` | `procurement_notices` | ordered by `publish_date desc` |
| `getArchiveReports` | `archive_reports` | ordered by `fiscal_year desc` |
| `getEServices`, `getEServiceBySlug`, `getRelatedEServices` | `e_services` | ordered by `id` |
| `getEServiceUsageStats` | `e_services` ⋈ `e_service_stats` | per-service monthly counters for the `/admin/eservices/statistics` report (ITA §3.4 — usage kept separate from web-visit stats) |
| `getCorporateContent` | `corporate_content` | single row |
| `getWebConfig`, `getOrgTheme`, `getSiteConfig`, `publishTheme`, `publishSiteConfig` | `web_config` | single row `"default"` |
| `getOrgStats`, `getCategoryCounts`, `getEServiceCategoryCounts` | derived | computed from the tables above |
| `getItaAssessmentByCode`, `getItaAssessmentIndex` | `ita` ⋈ `ita_year` ⋈ `ita_documents` | ITA/OIT assessment payload for `GET /api/ita/[code]` (+ `/api/ita` index) — topic + years + attachments with stored progress |
| `getAdminDashboardStats` | `pages`, `e_services`, `ita` ⋈ `ita_year`, `theme_settings`, `approval_documents`, `sys_audit_logs` | aggregate counts + latest audit trail for the `/admin` dashboard landing |

### 4.2a ITA assessment API (`/api/ita`)

Public read-only JSON endpoints for ITA/OIT evaluators (`refactorCode/schema.md`
§3):

| Endpoint | Response |
| --- | --- |
| `GET /api/ita` | `{ indicators: [{ itaCode, title, group, status, score }] }` — all 41 codes in numeric O1–O41 order with latest-year progress |
| `GET /api/ita/[code]` | `{ itaCode, title, years: [{ year, title, documentType, documentUrl, fileKey, group, status, score, documents: [{ id, title, documentType, documentUrl, fileKey, fileSize, fileType, sortOrder }] }] }` — `o1`–`o41` case-insensitive; `404` for unknown codes |

Both are DB-first with a demo-mode mock fallback and map directly onto the
drizzle row types (`src/lib/data-service.ts`, routes in `src/app/api/ita/`).

### 4.2b OIT approval-status API (`/api/approval`)

Public read-only endpoint for external agencies / ITAS to verify an approval
document by its number (`docs/e-sarabun.md` §2, route in
`src/app/api/approval/route.ts`):

| Endpoint | Response |
| --- | --- |
| `GET /api/approval?documentNumber=<เลขที่หนังสือ>` | `{ documentNumber, title, status, category, steps: [{ stepOrder, stepName, status, actionTakenAt, digitalSignatureHash }], timeline: [{ action, comment, createdAt }], payload }` — `payload` is the same e-CMS 2.0 JSON exchanged with the destination agency; `404` when the number is unknown |

CORS `*` + `Cache-Control: public, max-age=60` (approval state changes when
steps are acted on).

### 4.2c E-service usage tracking API (`/api/eservices/[slug]/track`)

Public fire-and-forget counter for ITA O28 evidence (route in
`src/app/api/eservices/[slug]/track/route.ts`):

| Endpoint | Behavior |
| --- | --- |
| `POST /api/eservices/[slug]/track?kind=service\|manual` | Upserts the current calendar-month row of `e_service_stats` for the service — `kind=service` increments `clickCount`, `kind=manual` increments `manualCount`. `200 { ok: true, service }`; `404` for unknown slug / kind; skips obvious bots (UA-based) so the report reflects real users. No auth — it is a public counter, deliberately kept out of `sys_audit_logs`. |

The buttons on the public card (`EServiceCard`) and detail page
(`/eservices/[slug]`) are wired through `EServiceAccessLink`
(`src/components/eservices/`) which pings this endpoint before opening the
external URL (`trackEServiceUse()` in `src/lib/eservice-track.ts`, with a
1.5 s per-link dedupe). The admin report at `/admin/eservices/statistics`
reads the same table via `getEServiceUsageStats()`.

### 4.2c Org chart API (`/api/org-chart`)

The org chart is served through its own CRUD API (routes in `src/app/api/org-chart/`),
read by the `OrgChartCanvas` component via the external store
(`src/lib/org-chart-store.ts`, `useSyncExternalStore`):

| Endpoint | Behavior |
| --- | --- |
| `GET /api/org-chart` | Public — `{ nodes: [{ id, position, data: { name, role, parentId, sortOrder } }], edges: [{ id, source, target }] }`; edges are derived from `parent_id` (one edge per child → parent) |
| `POST /api/org-chart` | Admin — create a node `{ name, role, parentId?, position?, imageUrl? }`; a new root lands below the lowest node; the parent's sibling group is renumbered; returns the created node (201), audit-logged `ORG_CHART/CREATE` |
| `PATCH /api/org-chart/[id]` | Admin — update any subset of `{ name, role, parentId, position, imageUrl }`; moving a node under itself/descendant is rejected (400); a position move renumbers its sibling group by `position_x`, a parent change renumbers both groups; audit-logged `ORG_CHART/UPDATE` |
| `DELETE /api/org-chart/[id]` | Admin — delete the node **and its whole subtree** (collected bottom-up); audit-logged `ORG_CHART/DELETE` |

### 4.2d ITA report PDF API (`/api/reports/ita-pdf`)

On-demand annual ITA report generator (`docs/update/1.md` §1 / §3) — renders
the same per-year dossier as `/ita/evaluation/[year]` (O1–O41 indicators,
status / score / attached documents, grouped by the four ITA bands) into a
Thai-capable PDF via **React-PDF** (`@react-pdf/renderer`, Sarabun fonts in
`public/fonts/`). Every generation is inserted into `generated_pdf_logs`.

| Endpoint | Behavior |
| --- | --- |
| `GET /api/reports/ita-pdf?year=2569&lang=th` | Public — `200 application/pdf` (`Content-Disposition: inline; filename="ITA-Report-<year>.pdf"`); `?year` defaults to the newest year present, `?lang` `th` (default) \| `en`; `400` malformed year, `404` no data for that year, `500` generation failure. CORS `*` for external tools |
| `OPTIONS /api/reports/ita-pdf` | CORS preflight (`GET, OPTIONS`) |

### 4.2e Upload metadata (`POST /api/covers`)

In addition to writing the resized webp cover, `POST /api/covers` records the
upload in `media_files` (category passed as an optional form field,
default `media`, `uploadedBy` from the admin session) via
`onConflictDoNothing` on `file_key`. Best-effort — metadata insert failures
and demo mode (no `DATABASE_URL`) never fail the upload itself.

### 4.3 Seeding

`npm run db:seed` (`src/db/seed/index.ts`) is idempotent:

1. Upserts the single `web_config` row (theme from `mockTheme` + `SITE_CONFIG` identity).
2. Creates the admin account via the Better Auth **Admin plugin** (`auth.api.createUser`)
   — credentials from `ADMIN_EMAIL` / `ADMIN_PASSWORD` (defaults
   `admin@thungsuk.go.th` / `admin1234`). Re-running never resets an existing password.
3. Seeds the ITA tables (documents, indicators, ITA-linked posts) via `seedIta()`
   from `src/db/seed/ita.ts`.
4. Seeds the org chart (mayor → deputy/permanent secretary → divisions) via
   `seedOrgChart()` from `src/db/seed/org-chart.ts` (skips when the table has rows;
   runs in production too — it backs ITA O1).
5. Seeds the remaining content tables from the mock dataset with `onConflictDoNothing()`
   (existing rows, including production edits, are never touched).

The `navigation.ts` / `approval.ts` tables (§2.16–§2.23) are seeded with demo
data: a bilingual menu tree + one `about` page (`seed/navigation.ts`) and two
approval templates — `DEFAULT` (general 3-level workflow) and
`TMP-OIT-APPROVAL` (OIT data certification before ITAS upload, per
`docs/e-sarabun.md` §2) — plus a sample in-flight `official_letter` document
with e-Saraban metadata (`saraban_metadata`) and audit entries
(`seed/approval.ts`). `e_service_stats` gets demo monthly rows spread across
the current and previous calendar year (`seedEServiceStats()` in
`seed/index.ts`, `onConflictDoNothing` — real counters are never overwritten).
Production rows are populated by the page-builder, the usage-track endpoint
and the e-approval admin workflows.

**Production (`NODE_ENV=production`)**: only the ITA/OIT-essential seeds run
— web config/settings, theme, the admin account, `ita` / `ita_year` /
`ita_documents` (+ ITA-linked posts), and the portal structure (`sys_navigation`
+ `pages`). The demo conveniences (mock news/e-GP/e-services/corporate content,
usage-stat rows, e-approval demo workflow + audit trail) are skipped so a
fresh production DB carries no placeholder data.

---

## 5. Migration Workflow

Config: `drizzle.config.ts` (`schema: './src/db/schema/*.ts'`, `dialect: postgresql`,
`out: './drizzle'`).

| Command | When |
| --- | --- |
| `npm run db:generate` (`drizzle-kit generate`) | After editing a schema file — creates a SQL migration under `drizzle/` |
| `npm run db:migrate` (`drizzle-kit migrate`) | Apply generated migrations |
| `npm run db:push` (`drizzle-kit push`) | Push schema directly (dev convenience; prefer migrations in shared envs) |
| `npm run db:seed` | Seed webconfig + admin + content after a fresh migration |

Better Auth schema is Drizzle-based; `npm run auth:generate` regenerates the
`users` / `sessions` / `accounts` / `verifications` tables from the auth config.

> **Fresh-DB note:** `drizzle/0001_graceful_valkyrie.sql` drops the legacy
> `departments` table with `CASCADE` and explicitly drops its FK on `users`.
> The explicit `DROP CONSTRAINT` is ordered **before** the cascade drop (and
> uses `IF EXISTS`), so a migration from `0000` on a brand-new database works
> — the cascade would otherwise remove the constraint first and the later
> `ALTER` would fail. Verified end-to-end: `npm run db:migrate` 0000→0007 on
> a fresh Postgres 16, then `npm run db:seed`.

---

## 6. Maintenance

Keep this document in sync with the schema:

1. **Edit** `src/db/schema/*.ts` first (conventions in §1.1).
2. **Generate + apply** a migration: `npm run db:generate && npm run db:migrate`.
3. **Update** the table reference in §2 (columns, types, indexes) and §3 (relations)
   for anything that changed.
4. If the data service or domain types changed, update §4 and `src/types/open-ita.ts`.
5. If seeded data changed, update `src/db/seed/` and re-run `npm run db:seed`.

Checklist when reviewing this doc: every table listed in §2 exists in
`src/db/schema/`, every column matches the code, and every index named in the code
is listed here.
