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
* **Page Rendering:** Craft.js JSON node serialization with dynamic database fallback.
* **i18n:** JSONB `LocalizedText` layout (`th`/`en`) stored directly in PostgreSQL tables.

---

## 📜 Agent Rules & Operating Principles

### 1. Database Schema Modifications (`src/db/schema.ts`)

* **Localized Fields:** Always represent dynamic user-facing text as `jsonb("field_name").$type<LocalizedText>()`. Never create separate redundant columns (e.g., `title_th`, `title_en`).
* **Relations:** Define relational queries explicitly using Drizzle's `relations(...)` helper.
* **Cascading Deletes:** FK relationships linked to master records (e.g., `itaCode`) must use `{ onDelete: "cascade" }`.

### 2. Multi-Language Handling (`src/lib/i18n-utils.ts`)

* Use `getLocalizedText(data, lang)` to safely parse `LocalizedText` objects.
* For Server Components, obtain locale params via standard page route params (`params: Promise<{ lang: string }>`).

### 3. Component & Page Rules

* **Craft.js Nodes:** Custom visual components built for dynamic pages must be registered under `src/components/builder/nodes/` and expose a `.craft` property.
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
│   ├── components/builder/  # Craft.js builder components & node inspectors
│   ├── db/
│   │   ├── index.ts         # Database connection client
│   │   └── schema.ts        # Core Drizzle ORM tables (ITA, Pages, News)
│   └── lib/
│       ├── auth.ts          # Better Auth setup
│       └── i18n-utils.ts    # Localization utility helpers
└── AGENTS.md                # Agent operational guidelines

```