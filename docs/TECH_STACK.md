🛠️ 1. TECH_STACK.md (ฉบับสมบูรณ์ครบทุกโมดูล)
# 🛠️ TECH_STACK.md: Enterprise Web Portal & ITA Management System Specification

**Project Architecture:** Hybrid Enterprise Web Portal & ITA Assessment Engine  
**Specification Standard:** Enterprise Production Specification  
**Core Frameworks:** Payload CMS v3 + Better Auth Engine + Next.js 15 (App Router) + Tailwind CSS v4

---

## 🏗️ 1. Core Runtime & Execution Environment
* **Framework:** Next.js 15 (App Router, Server Actions, React Server Components)
* **UI Engine:** React 19 (Server & Client Hydration Architecture)
* **Language & Runtime:** Node.js v20+ / TypeScript v5.0+
* **Styling & CSS Engine:** Tailwind CSS v4 (Dynamic Theme Token & High Contrast Support)
* **Compilation & Bundling:** Turbopack (Dev Mode) / SWC (Production)

---

## 🌐 2. Multi-Language Engine (TH/EN Architecture)
* **Localization Scope:** Dual-layer Localization (Frontend UI + Payload CMS Collections)
* **Locales Supported:**
  * `th` (Thai - Default / Fallback Locale)
  * `en` (English - Secondary Locale)
* **Routing Strategy:** Next.js i18n Sub-path / Header-based Locale Resolver (`/th/...`, `/en/...`)
* **CMS Localization:** Payload CMS Native Field-Level & Document-Level Localization
* **Fallback Behavior:** Auto-fallback to `th` if requested `en` string is empty or undefined

---

## 🔐 3. Authentication & Security Layer (Better Auth Engine)
* **Framework:** `better-auth` v1.x + `@better-auth/ui`
* **ID Strategy:** Global **UUID v4** Enforcement via `advanced.generateId` (`crypto.randomUUID()`)
* **Security & Session Architecture:**
  * **Token Security:** `encryptOAuthTokens: true` for encrypted token persistence
  * **OAuth State Management:** `storeStateStrategy: "database"`
  * **Base URL & Host Guard:** Dynamic wildcard pattern matching (`allowedHosts`, `trustedOrigins`)
  * **Secret Rotation Engine:** Multi-version keys via `secrets` array and `BETTER_AUTH_SECRETS`
* **Database Adapter Capabilities:**
  * **Direct Drivers:** `better-sqlite3`, `pg`, `mysql2`, `mongodb`
  * **ORM Drivers (Optional):** `@better-auth/prisma-adapter`, `@better-auth/drizzle-adapter`

---

## 🗄️ 4. Enterprise Content Management (Payload CMS v3 Engine)
* **CMS Core:** Payload CMS v3 (Native Next.js Integration)
* **Database Resolvers:**
  * `@payloadcms/db-sqlite`
  * `@payloadcms/db-postgres`
  * `@payloadcms/db-mongodb`
* **Rich Text Rendering:** `@payloadcms/richtext-lexical` (Custom Block Layout Builders)
* **Storage Provider:** `@payloadcms/storage-s3` (AWS S3 & Cloudflare R2 Compatibility)
* **Media Processing Pipeline:** `sharp` (Auto WebP Conversion, Multi-resolution Generation)

---

## 🏛️ 5. ITA 41-Item Module & Accessibility Engine
* **ITA Module:** Complete 41-item Open Data Integrity and Transparency Assessment (OIT o1 - o41)
* **Accessibility:** WCAG 2.1 Level AA Compliant
* **Theme Engine:** Dynamic Color Palette Switching + High Contrast Mode Support

---

## 📊 6. Multi-Database Resolver Mapping

| `DATABASE_TYPE` | Payload CMS Adapter | Better Auth Adapter | Column Type for Auth ID |
| :--- | :--- | :--- | :--- |
| **`sqlite`** | `@payloadcms/db-sqlite` | `sqliteAdapter` (`better-sqlite3`) | `TEXT` (UUID v4) |
| **`postgres`** | `@payloadcms/db-postgres` | `poolAdapter` (`pg`) | `UUID` / `VARCHAR(36)` |
| **`mariadb` / `mysql`** | `@payloadcms/db-postgres` (MySQL Dialect) | `poolAdapter` (`mysql2`) | `VARCHAR(36)` |
| **`mongodb`** | `@payloadcms/db-mongodb` | `mongodbAdapter` (`mongodb`) | `String` (`_id`) |

---

## 📦 7. Core Dependency Inventory

```json
{
  "dependencies": {
    "@better-auth/ui": "^1.0.0",
    "@payloadcms/db-mongodb": "^3.0.0",
    "@payloadcms/db-postgres": "^3.0.0",
    "@payloadcms/db-sqlite": "^3.0.0",
    "@payloadcms/next": "^3.0.0",
    "@payloadcms/richtext-lexical": "^3.0.0",
    "@payloadcms/storage-s3": "^3.0.0",
    "better-auth": "^1.0.0",
    "better-sqlite3": "^11.0.0",
    "mongodb": "^6.0.0",
    "mysql2": "^3.9.0",
    "next": "^15.0.0",
    "payload": "^3.0.0",
    "pg": "^8.11.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "sharp": "^0.33.0"
  },
  "devDependencies": {
    "@better-auth/drizzle-adapter": "^1.0.0",
    "@better-auth/prisma-adapter": "^1.0.0",
    "@types/better-sqlite3": "^7.6.0",
    "@types/node": "^20.0.0",
    "@types/pg": "^8.11.0",
    "@types/react": "^19.0.0",
    "tailwindcss": "^4.0.0",
    "tsx": "^4.0.0",
    "typescript": "^5.0.0"
  }
}
```

