Based on the architecture and codebase guidelines for the OpenITA Next.js platform, here is a full update to **`README.md`** that serves as a single, cohesive, fully synchronized documentation entry point for your project.

It covers the complete **Tech Stack**, **Project Structure**, **Multi-Language (TH/EN)** specifications, **Dynamic DB Schema (OIT/ITA, Pages, News/Gallery)**, and **Quick Setup Guide**.

---

# OpenITA — Open Data Integrity & Transparency Assessment Platform

> **Fiscal Year 2026 Edition**
> A Next.js-based enterprise web portal and ITA/OIT management platform designed to meet official Thai Public Sector Transparency & Integrity Assessment standards (O1–O41).

---

## 🛠 Tech Stack

* **Framework:** Next.js (App Router)
* **Language:** TypeScript
* **Styling & UI Components:** Tailwind CSS, Shadcn UI (Radix UI Primitives), Lucide Icons
* **Page Builder / Rendering:** Craft.js (with JSONB dynamic storage and fallback layouts)
* **Authentication:** Better Auth (`@better-auth/ui` & Drizzle Adapter)
* **Database & ORM:** PostgreSQL, Drizzle ORM (`postgres.js` driver)
* **Internationalization:** Native `[lang]` app routes with `next/root-params` for Server Components

---

## 📂 Project Structure

```text
├── src/
│   ├── app/
│   │   ├── [lang]/                  # Multi-language root route segment (th / en)
│   │   │   ├── (public)/
│   │   │   │   ├── oit/             # ITA / OIT (41 Indicators) routes
│   │   │   │   ├── eit/             # External Feedback Portal
│   │   │   │   ├── news/[id]/       # News details with photo galleries
│   │   │   │   ├── page.tsx         # Dynamic Craft.js fallback Landing Page
│   │   │   │   └── [slug]/page.tsx  # Dynamic Craft.js Page Renderer
│   │   │   └── dictionaries.ts      # Dictionary loader for server helpers
│   │   └── api/
│   │       └── auth/[...all]/       # Better Auth Next.js Route Handler
│   ├── components/
│   │   ├── builder/                 # Craft.js Page Builder & Settings Inspector
│   │   └── ui/                      # Shadcn UI Design System
│   ├── db/
│   │   ├── index.ts                 # Postgres Client & Drizzle ORM Connection
│   │   └── schema.ts                # PostgreSQL Schema Definitions
│   └── lib/
│       ├── auth.ts                  # Better Auth Server Configuration
│       ├── auth-client.ts           # Better Auth Client SDK
│       └── i18n-utils.ts            # Multi-Language (LocalizedText) Helpers
├── README.md                        # Project Overview & Setup Guide
└── .env.example                     # Environment Variable Template

```

---

## 🌐 Multi-Language (TH / EN) Specification

All dynamic content, page titles, navigation labels, news posts, and OIT indicator details store localized strings inside PostgreSQL using a native `jsonb` layout:

```typescript
export type LocalizedText = {
  th: string;
  en: string;
};

```

### Server Component Translation Helper

To resolve localized strings efficiently across Client/Server components:

```typescript
// src/lib/i18n-utils.ts
export type LocalizedText = {
  th: string;
  en: string;
};

export function getLocalizedText(
  textObj?: LocalizedText | string | null,
  lang: string = "th"
): string {
  if (!textObj) return "";
  if (typeof textObj === "string") return textObj;
  
  const currentLang = lang === "en" ? "en" : "th";
  return textObj[currentLang] || textObj.th || "";
}

```

---

## 🗄 Core Database Schema Summary (`src/db/schema.ts`)

The schema supports **ITA/OIT 41 items**, **Dynamic Dynamic Pages/Craft.js Layouts**, **Navigation Hierarchies**, and **News & Photo Galleries** with dual-language JSONB storage.

### 1. Navigation & Dynamic Pages

* `sys_navigation`: Self-referencing table for multi-level header/footer menus with localized titles (`th`/`en`).
* `dynamic_pages`: Stores dynamic page layout structures and Craft.js JSON nodes keyed by unique `slug`.

### 2. OIT / ITA Assessment Engine

* `ita_items`: Base table for the 41 standard indicators (`O1`–`O41`) categorized by fiscal year.
* `ita_item_contents`: Stores file download lists, external links, and structured accordion content in a JSONB `DynamicBlock[]` array.

### 3. News & Media Gallery

* `news_posts`: Stores official updates, cover images, rich text content, and structured `MediaItem[]` arrays for photo galleries.
* `news_tags`: Supports tagging for ITA indicator compliance (e.g., `OIT`, `ITA-2026`).

---

## ⚡ Quick Setup & Installation

### 1. Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="postgres://postgres:password@localhost:5432/openita_db"
BETTER_AUTH_SECRET="your-super-secret-key"
BETTER_AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

```

### 2. Install Dependencies

```bash
npm install

```

### 3. Database Migration & Push

Push your schema directly to your PostgreSQL database using Drizzle ORM:

```bash
npx drizzle-kit push

```

### 4. Run Development Server

```bash
npm run dev

```

Open [http://localhost:3000/th](http://localhost:3000/th) to view the Thai portal or [http://localhost:3000/en](http://localhost:3000/en) for the English edition.