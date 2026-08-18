# 🚀 OpenITA — Thai Local-Government Web Portal & ITA Disclosure Platform

> **อบต. ทุ่งสุข** — a Next.js web portal for Thai Subdistrict Administrative
> Organizations (องค์การบริหารส่วนตำบล) that doubles as an **ITA/OIT assessment
> platform** covering the NACC Integrity & Transparency Assessment indicators
> **O1–O41**.

The site serves the public portal (news, photo galleries, e-services, e-GP
procurement, ITA indicator disclosures, archive reports) and an authenticated
back office (document workflow with department-scoped RBAC, revision history,
audit trail, and a no-code **Theme Engine** editor) — fully bilingual
**Thai / English**.

---

## ✨ Key Features

* **ITA/OIT module (O1–O41)** — indicator dashboard with completeness scores,
  per-indicator disclosure documents (`ita` topics → `ita_year` records →
  `ita_documents` attachments, per `refactorCode/schema.md` §3), a Tiptap-rich-text
  body editor per indicator, and annual archive reports keyed by Buddhist Era
  fiscal year.
* **Governance & compliance** — `departments` scoping for RBAC, with every
  mutation trail recorded in the unified `sys_audit_logs` (schema.md §5).
* **e-Approval + e-Saraban workflow** — document instances run through
  role-bound templates (`DEFAULT`, `TMP-OIT-APPROVAL` for OIT data
  certification before ITAS upload); approvals support **digital signatures**
  (signature image + PKI certificate hash per step, per พ.ร.บ. ปฏิบัติราชการ
  ทางอิเล็กทรอนิกส์ 2565) and **e-Saraban / e-CMS 2.0 exchange metadata**
  (document category `official_letter` / `circular_letter`, speed/secrecy
  classes, sender/receiver agency codes) — spec: `docs/e-sarabun.md`. The
  `/admin/approval` panel lists documents (with speed-class badges), creates
  them from a template with full `saraban_metadata`, approves/rejects each
  step with a digital-signature hash, shows the audit timeline, and exports /
  sends documents to the destination agency via the **e-CMS 2.0 adapter**
  (`src/lib/e-cms.ts` — mock by default, real POST when `ECMS_2_ENDPOINT` is
  set). External agencies can verify a document's approval status + signature
  hashes by number via `GET /api/approval?documentNumber=…` (CORS-enabled,
  for ITAS evidence).
* **Public portal** — news with photo galleries / video / job postings
  (`posts`), e-GP procurement hub, LAO e-services with ThaID support, open-data
  hub, gallery, and a search-centric homepage.
* **E-Service usage statistics (ITA §3.4)** — every "เข้าสู่ระบบ" / manual
  click on the e-service cards and detail pages is counted into
  `e_service_stats` (one row per service per month) and reported at
  `/admin/eservices/statistics` with monthly/quarterly views — **kept
  separate from website visit statistics** as the ITA caution requires.
* **Org chart (ITA O1)** — `org_chart_nodes` tree rendered with React Flow on
  the public `/org-chart` page; the admin editor (`/admin/org-chart`) adds,
  edits, deletes and re-parents nodes by drag & drop (canvas positions and the
  hierarchy persist through `/api/org-chart`).
* **ITA PDF reports & in-browser document viewer** — `GET /api/reports/ita-pdf`
  renders the annual O1–O41 dossier into a Thai-capable PDF on demand
  (React-PDF + bundled Sarabun fonts, audit trail in `generated_pdf_logs`),
  downloadable from `/ita/evaluation/[year]`; the `PdfEmbed` / `PdfPreviewButton`
  components let assessors and citizens inspect disclosure PDFs in the browser
  without downloading them first. Uploads through `/api/covers` are recorded in
  the `media_files` metadata registry (auditable, storage-adapter-agnostic).
* **Theme Engine** — admin editor that persists a `ThemeConfig` (palette, fonts,
  shape, homepage hero + section ordering) to a single `web_config` row; supports
  `government` and `corporate` org modes.
* **Native i18n (th/en)** — locale-prefixed routes (`/th`, `/en`), and every
  dynamic content field stored as JSONB `LocalizedText` (`{ th, en }`) directly
  in PostgreSQL.
* **Demo mode** — runs the full site from a bundled mock dataset without a
  database (`DEMO_MODE=true`); flips to PostgreSQL automatically when
  `DATABASE_URL` is set.
* **Auth & RBAC** — Better Auth (email+password, username, admin plugin) with
  roles `officer / director / itaCoordinator / superAdmin` and department-scoped
  document permissions.
* **PWA & accessibility** — installable, web-push notifications (VAPID),
  accessibility controls (high contrast), cookie consent, and Gov Web 3.0
  security headers (HSTS, `X-Frame-Options: DENY`, `nosniff`, …).

---

## 🛠 Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js 16 (App Router, React Compiler) · React 19 · TypeScript 5 |
| **Styling / UI** | Tailwind CSS v4 · shadcn-style components (`@base-ui/react`, `radix-ui`) · Lucide icons · `next-themes` |
| **Rich text** | Tiptap 3 (`@tiptap/react` + starter-kit) — ProseMirror JSON bodies for ITA indicator posts |
| **Auth** | Better Auth (`better-auth` + `@better-auth-ui`) with Drizzle adapter, username + admin plugins, access-control RBAC |
| **Database / ORM** | PostgreSQL · Drizzle ORM (`drizzle-orm` + `drizzle-kit`) · `postgres.js` driver |
| **Data fetching** | React Server Components · Server Actions · TanStack Query |
| **Reports / PDF** | React-PDF (`@react-pdf/renderer`) — Sarabun Thai fonts, on-demand ITA reports |
| **PWA / push** | `web-push` (VAPID), service worker in `public/sw.js` |
| **Testing / lint** | Playwright (config in repo) · ESLint |

> Note: this project uses **Drizzle ORM + Better Auth** — it is *not* a Payload
> CMS or Craft.js project; earlier docs describing those stacks are outdated.

---

## 📁 Project Structure

```text
├── src/
│   ├── app/
│   │   ├── [lang]/                  # Locale route segment (th / en)
│   │   │   ├── (site)/              # Public site + authenticated back office
│   │   │   │   ├── (ita)/           #   ita · ita/[code] · ita-portal · ita-reports
│   │   │   │   ├── admin/           #   admin/theme · admin/settings · admin/pages (editors)
│   │   │   │   ├── auth/            #   sign-in / sign-up / forgot-password…
│   │   │   │   ├── dashboard/ news/ gallery/ e-gp/ eservices/ notifications/
│   │   │   │   ├── settings/ sitemap/ cookies/ privacy/ terms/
│   │   │   │   ├── [itaId]/         #   ITA indicator post / editor page
│   │   │   │   └── page.tsx         #   Homepage (section stack)
│   │   │   └── layout.tsx           # Locale layout
│   │   ├── actions/                 # Server Actions (e.g. ita-document.ts)
│   │   └── api/                     # /api/auth/[...all] (Better Auth) · /api/covers
│   ├── components/                  # Header/Footer, ita/, theme/, auth/, eservices/,
│   │   │                            # sections/ (corporate), settings/, ui/
│   ├── db/
│   │   ├── index.ts                 # Lazy, schema-aware postgres.js + Drizzle connection (getDb)
│   │   ├── schema/                  # auth-schema · content · governance · settings · navigation · approval · relations · index.ts (barrel)
│   │   └── seed/                    # index.ts (webconfig + admin + content), ita.ts (ITA O1–O41)
│   ├── i18n/                        # config (locales), dictionaries/, request
│   ├── lib/                         # auth · data-service · config · theme-engine · i18n-utils ·
│   │   │                            # audit (logAuditEvent) · theme-override · auth-permissions · seo · tiptap-render …
│   ├── data/mock-data.ts            # Demo-mode mock dataset
│   ├── types/open-ita.ts            # Domain models (LocalizedText, NewsItem, ThemeConfig, …)
│   └── types/ita.ts                 # ITA portal types on drizzle rows (ItaIndicator, ItaDocument)
├── public/                          # downloads/ (PDFs), icons/, images/, sw.js
├── docs/SCHEMA.md                   # Database schema reference & maintenance guide
├── drizzle.config.ts                # Drizzle Kit config (schema: src/db/schema/*.ts)
└── .env.example
```

---

## 🌐 Internationalization (TH / EN)

* Locale is the first route segment: `/th` (default) and `/en`. `src/proxy.ts`
  redirects unlocalized paths to the default locale; the matcher excludes
  `api`, static assets and files.
* UI copy comes from dictionaries — `src/i18n/dictionaries/{th,en}.json`,
  loaded per-request via `getDictionary()` / `getLocale()` from
  `src/i18n/request.ts` (locale resolved by `src/i18n/config.ts`).
* Dynamic content is stored as JSONB `LocalizedText` (`{ th, en }`) and read
  directly with the active locale — `item.title[lang]` (see
  `src/types/open-ita.ts` for the `LocalizedText` shape). For safe parsing of
  values that may be `string | LocalizedText | null`, use the
  `getLocalizedText(value, lang)` helper in `src/lib/i18n-utils.ts`.

> **Spec source:** the architecture, schema and reference implementations live
> in `refactorCode/` (`readme.md`, `agents.md`, `schema.md`, `example_code.md`)
> — keep code aligned to those files; `docs/SCHEMA.md` is the maintenance guide
> for the live schema.

---

## 🗄 Database

PostgreSQL schema defined in **`src/db/schema/`** — see
**[docs/SCHEMA.md](docs/SCHEMA.md)** for the full table reference, relations,
data-access mapping and maintenance workflow.

Key tables: `users`/`sessions`/`accounts`/`verifications` (Better Auth),
`ita`, `ita_year`, `ita_documents` (ITA/OIT portal), `posts` (news/jobs/events),
`procurement_notices`, `archive_reports`, `e_services`, `e_service_stats`
(e-service usage counters, ITA §3.4), `corporate_content`, `departments`, the
single-row `web_config`, plus the `refactorCode/*.md` additions:
`sys_navigation`, `dynamic_pages` (page builder), `pages` (Tiptap bodies),
`theme_settings`, `web_settings`, the `approval_*` e-approval workflow, the
unified `sys_audit_logs` / `approval_audit_logs`, `org_chart_nodes`, and the
file/report bookkeeping tables `media_files` + `generated_pdf_logs`.

The data layer (`src/lib/data-service.ts`) is **DB-first with a mock fallback**:
every accessor queries the database when `DATABASE_URL` is set and rows exist,
otherwise it serves the bundled demo dataset. Connections are lazy so the static
build never needs a database.

---

## ⚡ Quick Start

### 1. Environment

Copy `.env.example` to `.env` and set at least:

```env
# Demo mode runs without a database (default true)
DEMO_MODE=true

# PostgreSQL — set this to switch to the real DB path
DATABASE_URL=postgresql://root:mypassword@localhost:5432/openita

# Better Auth
BETTER_AUTH_SECRET=your-super-secret-key
BETTER_AUTH_URL=http://localhost:3000

# Admin account seeded by `npm run db:seed` (and auto-created in demo mode)
ADMIN_EMAIL=admin@thungsuk.go.th
ADMIN_PASSWORD=admin1234
```

PWA push (optional): generate VAPID keys with `npx web-push generate-vapid-keys`
and fill `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`.

### 2. Install

```bash
npm install
```

### 3. Database (skip if staying in demo mode)

```bash
npm run db:generate   # create migration from schema changes (after edits)
npm run db:migrate    # apply migrations
npm run db:seed       # seed webconfig row + admin user + content tables
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000/th](http://localhost:3000/th) for the Thai portal,
[http://localhost:3000/en](http://localhost:3000/en) for English, and
`/auth/sign-in` to log in as the seeded admin (admin editors under `/admin`).

### 5. Uploads / CDN (optional)

Runtime uploads default to `UPLOAD_TYPE=local` (files under
`public/uploads/`). To use a real CDN, set `UPLOAD_TYPE=s3` — the storage
adapter (`src/lib/uploads.ts`) supports any S3-compatible store:

* **Self-hosted (MinIO on Docker)** — `docker compose up -d minio-init minio`
  starts a local S3-compatible CDN (API `:9000`, console `:9001`) and creates
  the upload bucket; then point the app at it with `S3_ENDPOINT=http://localhost:9000`
  + `S3_FORCE_PATH_STYLE=true` (see `.env.example`).
* **Full stack in one command** — `docker compose up -d --build` builds the
  app from `./Dockerfile` (Next.js `output: "standalone"`) and starts app
  (`:3000`) + MinIO CDN + Postgres (`:5433`). A `migrate` one-shot runs
  `drizzle-kit migrate` + the seed automatically after the DB is healthy and
  before the app starts — a fresh clone boots with a ready database
  (manual host-side migrate/seed against `localhost:5433` still possible).
* **Cloudflare R2** — set `S3_BUCKET` + `S3_ENDPOINT=https://<account>.r2.cloudflarestorage.com`
  + the R2 access keys; the adapter auto-detects R2 (region `auto`, path-style).
* **Any other S3 / AWS** — `S3_REGION` (+ `S3_FORCE_PATH_STYLE` for MinIO-style stores).

---

## 🔧 Scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `dev` | `next dev` | Development server |
| `build` | `next build` | Production build |
| `start` | `next start` | Serve the production build |
| `lint` | `eslint` | Lint the codebase |
| `db:generate` | `drizzle-kit generate` | Generate SQL migration from schema |
| `db:migrate` | `drizzle-kit migrate` | Apply migrations |
| `db:push` | `drizzle-kit push` | Push schema directly (dev) |
| `db:seed` | `tsx src/db/seed/index.ts` | Seed webconfig + admin + content |
| `auth:generate` | `npx auth@latest generate --output src/db/schema` | Regenerate Better Auth schema |

Typecheck: `npx tsc --noEmit`.

---

## 📚 Documentation

* **`refactorCode/`** — the platform spec: `readme.md` (overview & structure),
  `agents.md` (agent rules), `schema.md` (unified Drizzle schema + audit
  helper), `example_code.md` (db/auth/i18n/renderer reference code).
* **[docs/SCHEMA.md](docs/SCHEMA.md)** — database schema reference, conventions,
  data-access mapping, migration and maintenance workflow.
* **[docs/TOOLS.md](docs/TOOLS.md)** — tool selection per ITA/OIT indicator
  (Craft.js / Tiptap / React Flow / React-PDF …) with implementation status.
* **[docs/e-sarabun.md](docs/e-sarabun.md)** — enhanced e-Approval &
  e-Saraban schema (digital signatures, e-CMS 2.0 exchange, OIT approval
  workflow `TMP-OIT-APPROVAL`).
* **[docs/google-provider.md](docs/google-provider.md)** — Google social
  sign-in setup & usage (Better Auth `/api/auth/callback/google`).
* **[docs/line-provider.md](docs/line-provider.md)** — LINE social sign-in
  setup & usage (Better Auth `/api/auth/callback/line`).

---

## 🏛 Compliance Notes

* **ITA/OIT indicators O1–O41** — `ita` topics (one row per code O1–O41),
  `ita_year` per-year disclosure records, `ita_documents` attachments, and
  optional linked `posts` (Tiptap bodies + องค์ประกอบด้านข้อมูล component checklists).
* **E-Service stats (ITA §3.4)** — `e_service_stats` records who actually used
  each e-service (access + manual clicks, monthly), **separate from website
  visit statistics** — the ITA caution forbids substituting web-visit or
  document-throughput stats for e-service usage.
* **Audit trail** — every mutation is recorded in the unified `sys_audit_logs`
  (module/action/entity taxonomy per `refactorCode/schema.md` §5).
* **RBAC** — role + department scoping (a Finance officer only edits their own
  division's documents); enforced via `src/lib/auth-permissions.ts` and server
  actions.
