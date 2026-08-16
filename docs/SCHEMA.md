# 📋 SCHEMA.md — Database Schema Reference

**Project:** OpenITA — Thai Subdistrict Administrative Organization (อบต.) web portal & ITA/OIT disclosure platform

**Stack:** PostgreSQL · Drizzle ORM (`postgres.js` driver) · Better Auth (Drizzle adapter)

This document is the **single source of truth for the database schema**. It mirrors
`src/db/schema/*.ts` table-for-table. If the two ever disagree, the code wins —
update this file (see [Maintenance](#6-maintenance)).

---

## 1. Overview

The schema is split into five modules under `src/db/schema/`, each covering one concern:

| Module | Tables | Purpose |
| --- | --- | --- |
| `auth-schema.ts` | `users`, `sessions`, `accounts`, `verifications` | Better Auth engine tables (Drizzle adapter, `usePlural: true`) |
| `content.ts` | `ita_documents`, `ita_indicators`, `posts`, `procurement_notices`, `archive_reports`, `e_services`, `corporate_content` | Domain content entities (ITA, news, e-GP, e-services, corporate homepage) |
| `governance.ts` | `departments`, `ita_document_versions`, `audit_logs` | ITA document workflow, revision history, immutable audit trail |
| `settings.ts` | `web_config` | Single-row org configuration (theme + site config) |
| `relations.ts` | — | Centralized Drizzle `relations()` for all tables |

`src/db/schema/index.ts` is the (currently empty) barrel export; consumers import
from the individual modules (e.g. `@/db/schema/content`).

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
* **Primary keys**: auth/governance tables use `uuid` with
  `pg_catalog.gen_random_uuid()`; content tables use stable human-readable `text`
  ids (`"doc-01"`, `"news-01"`, `"egp-01"`, `"es-01"`, `"ita-2569"`).
* **Fiscal years** are Buddhist Era (e.g. `2569` = CE 2026).

### 1.2 Domain model

The domain shapes live in `src/types/open-ita.ts` (`LocalizedText`, `ItaDocument`,
`ItaIndicator`, `NewsItem`, `ProcurementNotice`, `ArchiveReport`, `EService`,
`Department`, `ItaDocumentVersion`, `AuditLog`, `WebConfig`, `ThemeConfig`,
`SiteConfig`, `CorporateContent`, `ItaPostContent`, …). JSONB columns are typed
with `$type<…>()` so a row maps 1:1 onto those types.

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
| `departmentId` | `uuid` | FK → `departments.id`, `onDelete: set null` — RBAC scoping unit |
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

### 2.5 `ita_documents` — content.ts

One row per disclosed NACC indicator code (O1–O41); `ita_code` is unique.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `text` | PK, e.g. `"doc-01"` |
| `itaCode` | `text` | not null, **unique** — e.g. `"O1"`, `"O14"`, `"O36"` |
| `title` | `jsonb` | `$type<LocalizedText>()`, not null |
| `category` | `text` | CHECK `policy` \| `procurement` \| `hr` \| `budget` (`ItaCategory`), not null |
| `fileUrl` | `text` | not null — disclosed PDF path |
| `fileSize` | `text` | not null, human-readable (e.g. `"1.2 MB"`) |
| `publishDate` | `date` | not null, `YYYY-MM-DD` |
| `downloadCount` | `integer` | not null, default `0` |
| `status` | `text` | CHECK `draft` \| `pending_review` \| `rejected` \| `published` \| `archived` (`ItaDocumentStatus`), default `draft`, not null |
| `fiscalYear` | `integer` | default `2569`, not null (Buddhist Era) |
| `description` | `jsonb` | `$type<LocalizedText>()` |
| `rejectionReason` | `text` | populated when `status = rejected` |
| `departmentId` | `uuid` | FK → `departments.id`, `onDelete: set null` |
| `createdById` | `uuid` | FK → `users.id`, `onDelete: set null` |
| `approvedById` | `uuid` | FK → `users.id`, `onDelete: set null` |
| `approvedAt` | `timestamp` | `withTimezone` |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Indexes: `ita_documents_category_idx`, `ita_documents_status_idx`,
`ita_documents_department_idx`, `ita_documents_code_year_idx` (`ita_code`, `fiscal_year`).

### 2.6 `ita_indicators` — content.ts

ITA dashboard indicators — one row per O-code, `code` is the shared join key with
`ita_documents.ita_code`.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `code` | `text` | PK, e.g. `"O1"` … `"O41"` |
| `title` | `jsonb` | `$type<LocalizedText>()`, not null |
| `group` | `text` | CHECK `basic` \| `procurement` \| `hr` \| `integrity` (`ItaGroup`), not null |
| `status` | `text` | CHECK `published` \| `preparing` \| `pending` (`ItaStatus`), not null |
| `score` | `integer` | not null, 0–100 disclosure-completeness |
| `redirectUrl` | `text` | optional — overrides `/ita/[code]` with a custom link target |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Indexes: `ita_indicators_group_idx`.

### 2.7 `posts` — content.ts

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

### 2.11 `corporate_content` — content.ts

Corporate homepage bundle (Theme Engine Phase 4) — single fixed row.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `text` | PK, default `"default"` — singleton |
| `content` | `jsonb` | `$type<CorporateContent>()`, not null — `{ features, testimonials, pricing }` |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

---

### 2.12 `departments` — governance.ts

Internal divisions (กอง/สำนัก/กลุ่มงาน) — the RBAC scoping unit.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `uuid` | PK, default `gen_random_uuid()` |
| `code` | `text` | not null, **unique** — e.g. `"FINANCE"`, `"HR"`, `"PROCUREMENT"` |
| `name` | `jsonb` | `$type<Department["name"]>()`, not null |
| `description` | `text` | |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Indexes: `departments_code_idx` (unique).

### 2.13 `ita_document_versions` — governance.ts

Revision history of `ita_documents` rows — one row per uploaded revision, newest first.

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `uuid` | PK, default `gen_random_uuid()` |
| `documentId` | `text` | not null, FK → `ita_documents.id`, `onDelete: cascade` |
| `versionNumber` | `integer` | not null — 1-based revision ordinal |
| `fileUrl` / `fileName` | `text` | not null |
| `fileSize` | `integer` | not null — bytes |
| `uploadedById` | `uuid` | not null, FK → `users.id`, `onDelete: restrict` |
| `changeNote` | `text` | what changed in this revision |
| `uploadedAt` | `timestamp` | default now, not null |
| `createdAt` / `updatedAt` | `timestamp` | audit columns |

Indexes: `ita_document_versions_document_idx`, `ita_document_versions_uploaded_by_idx`.

### 2.14 `audit_logs` — governance.ts

Immutable audit trail (government compliance): every CREATE / UPDATE / APPROVE /
DELETE with actor, department, document and request metadata. History is kept when
referenced rows are removed (`onDelete: set null`).

| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `uuid` | PK, default `gen_random_uuid()` |
| `action` | `text` | not null — e.g. `"CREATE_DOCUMENT"`, `"APPROVE_DOCUMENT"` |
| `details` | `text` | |
| `ipAddress` | `text` | |
| `userAgent` | `text` | |
| `userId` | `uuid` | FK → `users.id`, `onDelete: set null` |
| `departmentId` | `uuid` | FK → `departments.id`, `onDelete: set null` |
| `documentId` | `text` | FK → `ita_documents.id`, `onDelete: set null` |
| `createdAt` | `timestamp` | default now, not null |

Indexes: `audit_logs_user_idx`, `audit_logs_action_idx`, `audit_logs_document_idx`,
`audit_logs_created_at_idx`.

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
(`auth-schema.ts` / `content.ts` / `governance.ts` reference each other's tables
for FKs). The FK `references(() => …)` callbacks stay lazy in their owning modules.

```text
users ─┬─ one  departments        (departmentId)
       ├─ many sessions
       ├─ many accounts
       ├─ many itaDocuments        (docCreator:   createdById)
       ├─ many itaDocuments        (docApprover:  approvedById)
       ├─ many itaDocumentVersions (uploadedById)
       └─ many auditLogs           (userId)

sessions / accounts ── one users

departments ── many users · many itaDocuments · many auditLogs

itaDocuments ── one departments (departmentId)
             ├─ one users  (docCreator:  createdById)
             ├─ one users  (docApprover: approvedById)
             ├─ many itaDocumentVersions
             └─ many auditLogs

itaDocumentVersions ── one itaDocuments · one users (uploadedBy)

auditLogs ── one users · one departments · one itaDocuments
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
| `getDocuments`, `getDocumentByCode`, `getRelatedDocuments`, `getRecentDocuments` | `ita_documents` | ordered by `ita_code` |
| `getIndicators` | `ita_indicators` | ordered by `code` |
| `getNews`, `getNewsById`, `getRelatedNews` | `posts` | ordered by `publish_date desc` |
| `getGalleryAlbums` | `posts` | rows with `media.coverImage` |
| `getJobOpenings` | `posts` | rows with `jobMeta` |
| `getPostByItaId`, `publishItaPost` | `posts` | keyed on `ita_id` (upsert) |
| `getItaComponentProgress` | `posts` | derived from `content.components` |
| `getProcurementNotices`, `getProcurementNoticeById`, `getRelatedProcurementNotices` | `procurement_notices` | ordered by `publish_date desc` |
| `getArchiveReports` | `archive_reports` | ordered by `fiscal_year desc` |
| `getEServices`, `getEServiceBySlug`, `getRelatedEServices` | `e_services` | ordered by `id` |
| `getCorporateContent` | `corporate_content` | single row |
| `getWebConfig`, `getOrgTheme`, `getSiteConfig`, `publishTheme`, `publishSiteConfig` | `web_config` | single row `"default"` |
| `getOrgStats`, `getCategoryCounts`, `getEServiceCategoryCounts` | derived | computed from the tables above |

### 4.3 Seeding

`npm run db:seed` (`src/db/seed/index.ts`) is idempotent:

1. Upserts the single `web_config` row (theme from `mockTheme` + `SITE_CONFIG` identity).
2. Creates the admin account via the Better Auth **Admin plugin** (`auth.api.createUser`)
   — credentials from `ADMIN_EMAIL` / `ADMIN_PASSWORD` (defaults
   `admin@thungsuk.go.th` / `admin1234`). Re-running never resets an existing password.
3. Seeds the content tables from the mock dataset with `onConflictDoNothing()`
   (existing rows, including production edits, are never touched).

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
