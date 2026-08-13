/**
 * OpenITA — Seed data (run: `npm run db:seed`).
 *
 * Seeds the single webconfig row so the production read path (`getOrgTheme`
 * / `getWebConfig` in data-service.ts) has something to serve: active theme
 * from `mockTheme` (the same document demo mode serves) + `SITE_CONFIG`
 * identity. Idempotent — re-running upserts the row.
 *
 * Also creates the admin account (Better Auth) used to sign in to the
 * /admin editors. Credentials come from `ADMIN_EMAIL` / `ADMIN_PASSWORD` env
 * vars (defaults below); the account is created via the **Admin plugin's**
 * `auth.api.createUser` — same endpoint as `authClient.admin.createUser` — so
 * the user row, the credential account (password hashed exactly like a
 * browser sign-up) and the `admin` role are all set in one call. Idempotent —
 * an existing account with the same email is left untouched (re-running does
 * not reset the password).
 *
 * Finally, seeds the **content tables** (`src/db/schema/content.ts`) from the
 * mock dataset — the production target for `getDocuments()` / `getNews()` /
 * `getProcurementNotices()` / `getArchiveReports()` / `getIndicators()` /
 * `getEServices()` / `getCorporateContent()`. Each insert is
 * `onConflictDoNothing()`, so re-running is a no-op for already-seeded rows
 * (existing rows — including any edited in production — are never touched).
 */
import { sql } from "drizzle-orm";

import { getDb } from "@/db";
import {
  archiveReports,
  corporateContent,
  eServices,
  itaDocuments,
  itaIndicators,
  newsItems,
  procurementNotices,
} from "@/db/schema/content";
import { webConfig } from "@/db/schema/settings";
import { users } from "@/db/schema/auth-schema";
import {
  mockArchiveReports,
  mockCorporateContent,
  mockDocuments,
  mockEServices,
  mockIndicators,
  mockNews,
  mockProcurementNotices,
  mockTheme,
} from "@/data/mock-data";
import { auth } from "@/lib/auth";
import { DEFAULT_SITE_CONFIG, SITE_CONFIG, WEB_CONFIG_ID } from "@/lib/config";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@thungsuk.go.th";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin1234";
const ADMIN_NAME = process.env.ADMIN_NAME ?? "Site Admin";

export async function seedWebConfig(): Promise<void> {
  const db = getDb();
  await db
    .insert(webConfig)
    .values({
      id: WEB_CONFIG_ID,
      egpId: SITE_CONFIG.egpId,
      orgType: mockTheme.orgType,
      theme: mockTheme,
      themeVersion: mockTheme.version,
      publishedAt: null,
      siteConfig: DEFAULT_SITE_CONFIG,
    })
    .onConflictDoUpdate({
      target: webConfig.id,
      set: {
        egpId: sql`excluded.egp_id`,
        orgType: sql`excluded.org_type`,
        theme: sql`excluded.theme`,
        themeVersion: sql`excluded.theme_version`,
        publishedAt: sql`excluded.published_at`,
        siteConfig: sql`excluded.site_config`,
      },
    });
}

/**
 * Seeds the content tables from the mock dataset. Every insert is
 * `onConflictDoNothing()` keyed on the natural primary key (`id` /
 * `ita_code` / `code` / `fiscal_year` / `slug`), so the script is idempotent
 * and never overwrites production edits.
 */
export async function seedContent(): Promise<void> {
  const db = getDb();

  // ITA documents + indicators — one row per O-code (O1–O41) in each table.
  await db.insert(itaDocuments).values(mockDocuments).onConflictDoNothing();
  await db.insert(itaIndicators).values(mockIndicators).onConflictDoNothing();

  // News / announcements / job postings / events.
  await db.insert(newsItems).values(mockNews).onConflictDoNothing();

  // e-GP procurement notices.
  await db.insert(procurementNotices).values(mockProcurementNotices).onConflictDoNothing();

  // Annual ITA assessment reports.
  await db.insert(archiveReports).values(mockArchiveReports).onConflictDoNothing();

  // LAO e-services.
  await db.insert(eServices).values(mockEServices).onConflictDoNothing();

  // Corporate homepage content — single fixed row (like web_config).
  await db
    .insert(corporateContent)
    .values({ id: "default", content: mockCorporateContent })
    .onConflictDoNothing();
}

/** Creates the admin account (if missing) and promotes it to role `admin`. */
export async function seedAdmin(): Promise<void> {
  const db = getDb();

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(sql`lower(${users.email}) = lower(${ADMIN_EMAIL})`)
    .limit(1);

  if (existing.length === 0) {
    // Admin plugin path: creates the user row, hashes the password and links
    // the credential account, and sets the role in a single call. Called from
    // a script there is no request/session context, so the admin permission
    // check is skipped (the endpoint only enforces it for HTTP requests with
    // a session — see better-auth's create-user route).
    const { user } = await auth.api.createUser({
      body: {
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        name: ADMIN_NAME,
        role: "admin",
      },
    });
    console.log(`Created admin account "${user.email}".`);
  } else {
    console.log(`Admin account "${ADMIN_EMAIL}" already exists — skipped.`);
  }

  // `createUser` doesn't verify the email (no email-verification flow here)
  // — mark the seeded admin as verified so sign-in is unconditional.
  await db
    .update(users)
    .set({ role: "admin", emailVerified: true })
    .where(sql`lower(${users.email}) = lower(${ADMIN_EMAIL})`);
}

async function main() {
  await seedWebConfig();
  await seedAdmin();
  await seedContent();
}

main()
  .then(() => {
    console.log(
      "Seeded web_config row, admin account and content tables (mock → DB).",
    );
    process.exit(0);
  })
  .catch((error) => {
    console.error("Failed to seed:", error);
    process.exit(1);
  });
