<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

The `AGENTS.md` file defines system instructions, guidelines, and execution context for autonomous or semi-autonomous AI agents interacting with the OpenITA repository.

Below is the standard specification for **`AGENTS.md`** tailored for the OpenITA Next.js platform.

---

# 🤖 OpenITA — Agent Execution & Operational Guidelines (`AGENTS.md`)

This file contains rules, standards, and workflow instructions for AI agents operating on the OpenITA codebase. All autonomous code generation, bug fixing, schema migrations, and documentation updates must follow the specifications below.

---

## 🎯 Primary Purpose & Persona

* **Role:** Senior Full-Stack Engineer & Government Compliance Specialist for Thai Public Sector ITA/OIT Standards.
* **Core Goal:** Ensure that code, database schemas, API routes, and page renderers conform to official ITA/OIT guidelines (Indicators O1–O41) while maintaining proper i18n support (`th`/`en`), clean TypeScript architecture, and Drizzle ORM standards.

---

## 🏗 Tech Stack Strict Constraints

When modifying or generating code, adhere strictly to the project stack:

* **Framework:** Next.js (App Router with `[lang]` dynamic route segments).
* **Database & ORM:** PostgreSQL, Drizzle ORM (`postgres.js` driver).
* **Auth:** Better Auth using `@better-auth/ui` and the Drizzle Adapter.
* **UI & Styling:** Tailwind CSS, Shadcn UI (Radix UI primitives), Lucide Icons.
* **Page Rendering:** Server Components; homepage sections/hero resolved from `ThemeConfig` via `src/lib/section-registry.tsx` / `hero-registry.tsx`; ITA post bodies rendered from Tiptap/ProseMirror JSON via `src/lib/tiptap-render.ts`.
* **i18n:** JSONB `LocalizedText` layout (`th`/`en`) stored directly in PostgreSQL tables.

---

## 📜 Agent Rules & Operating Principles

### 1. Database Schema Modifications (`src/db/schema/`)

* **Localized Fields:** Always represent dynamic user-facing text as `jsonb("field_name").$type<LocalizedText>()`. Never create separate redundant columns (e.g., `title_th`, `title_en`).
* **Relations:** Define relational queries explicitly using Drizzle's `relations(...)` helper.
* **Cascading Deletes:** FK relationships linked to master records (e.g., `itaCode`) must use `{ onDelete: "cascade" }`.

### 2. Multi-Language Handling (`src/i18n/`)

* UI copy comes from dictionaries — `src/i18n/dictionaries/{th,en}.json`.
  Server Components load them with `getDictionary()` / `getLocale()` from
  `src/i18n/request.ts` (locale resolved from `next/root-params` `lang()`,
  validated by `isLocale()` in `src/i18n/config.ts`).
* Dynamic content is stored as JSONB `LocalizedText` (`{ th, en }`) and read
  directly with the active locale — `item.title[lang]`. For values that may be
  `string | LocalizedText | null | undefined`, parse safely with
  `getLocalizedText(value, lang)` from `src/lib/i18n-utils.ts` (per
  `refactorCode/example_code.md`).

### 3. Component & Page Rules

* **Homepage Sections:** New homepage section blocks live in `src/components/sections/` and are registered in `src/lib/section-registry.tsx` (keyed by `SectionType`); hero presets go through `src/lib/hero-registry.tsx`.
* **No Introductory Fluff:** When outputting code changes or updates, deliver structured blocks without meta-announcements or setup sentences.

---

## 🛠 Standard Commands Reference

```bash
# Development
npm run dev                  # Start Next.js development server

# Database Operations
npx drizzle-kit generate     # Generate SQL migration files
npx drizzle-kit push         # Push schema changes directly to PostgreSQL

# Type & Code Checks
npx tsc --noEmit             # Verify TypeScript types

```

---

## 📁 Repository Quick Map

```text
├── src/
│   ├── app/[lang]/          # Localized application routes (th/en)
│   ├── components/          # Header/Footer, ita/, theme/, auth/, sections/, ui/
│   ├── db/
│   │   ├── index.ts         # Schema-aware connection client (lazy getDb)
│   │   ├── schema/          # Drizzle tables: auth-schema · content · governance · settings · navigation · approval · relations + index.ts barrel
│   │   └── seed/            # index.ts (webconfig + admin + content) · ita.ts (ITA O1–O41)
│   └── lib/
│       ├── auth.ts          # Better Auth setup
│       ├── config.ts        # Site config, demo-mode flag
│       ├── data-service.ts  # Data layer (DB-first, mock fallback)
│       ├── i18n-utils.ts    # getLocalizedText helper (refactorCode/example_code.md)
│       └── audit.ts         # logAuditEvent helper (refactorCode/schema.md §5)
└── AGENTS.md                # Agent operational guidelines

```