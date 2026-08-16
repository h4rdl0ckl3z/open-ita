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
 * The ITA portion (documents, indicators, ITA-linked posts) lives in
 * `seed/ita.ts` (`seedIta()`).
 */
import { sql } from "drizzle-orm";

import { getDb } from "@/db";
import {
  archiveReports,
  corporateContent,
  eServiceStats,
  eServices,
  posts,
  procurementNotices,
} from "@/db/schema/content";
import { departments } from "@/db/schema/governance";
import { webConfig } from "@/db/schema/settings";
import { users } from "@/db/schema/auth-schema";
import { seedApproval } from "./approval";
import { seedNavigation, seedPages } from "./navigation";
import { seedTiptapPages } from "./pages";
import { seedThemeSettings } from "./theme-settings";
import { seedWebSettings } from "./web-settings";
import type { LocalizedText } from "@/types/open-ita";
import {
  mockArchiveReports,
  mockCorporateContent,
  mockEServices,
  mockNews,
  mockProcurementNotices,
  mockTheme,
} from "@/data/mock-data";
import { auth } from "@/lib/auth";
import { DEFAULT_SITE_CONFIG, SITE_CONFIG, WEB_CONFIG_ID } from "@/lib/config";
import { seedIta } from "./ita";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@thungsuk.go.th";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin1234";
const ADMIN_NAME = process.env.ADMIN_NAME ?? "Site Admin";
const ADMIN_USERNAME = process.env.ADMIN_USERNAME ?? "admin";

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
 *
 * The one deliberate exception is **ITA-linked posts** (`posts.ita_id` set):
 * their `content` (disclosure body + the องค์ประกอบด้านข้อมูล checklist)
 * follows the mock dataset as the source of truth, so re-running the seed
 * *refreshes* it (`onConflictDoUpdate`) instead of skipping the row — this is
 * what keeps the DB in sync when the manual checklist evolves (e.g. posts
 * seeded before `content.components` existed). Non-ITA posts keep the
 * insert-or-skip contract.
 */
export async function seedContent(): Promise<void> {
  const db = getDb();

  // News / announcements / job postings / events (ITA-linked posts are
  // seeded by `seedIta()` in `seed/ita.ts`).
  await db
    .insert(posts)
    .values(mockNews.filter((post) => !post.itaId))
    .onConflictDoNothing();

  // e-GP procurement notices.
  await db.insert(procurementNotices).values(mockProcurementNotices).onConflictDoNothing();

  // Annual ITA assessment reports.
  await db.insert(archiveReports).values(mockArchiveReports).onConflictDoNothing();

  // LAO e-services — `slug` is unique; refresh the spec fields (code/icon/
  // service/manual URLs, active flag, sort order) from the mock dataset on
  // every run so existing rows pick up the `e-services.md` columns added
  // after they were first seeded (the localised bodies are kept in sync the
  // same way).
  await db
    .insert(eServices)
    .values(mockEServices)
    .onConflictDoUpdate({
      target: eServices.slug,
      set: {
        title: sql.raw(`excluded.title`),
        shortDesc: sql.raw(`excluded.short_desc`),
        description: sql.raw(`excluded.description`),
        category: sql.raw(`excluded.category`),
        status: sql.raw(`excluded.status`),
        audience: sql.raw(`excluded.audience`),
        fees: sql.raw(`excluded.fees`),
        processingTime: sql.raw(`excluded.processing_time`),
        prerequisites: sql.raw(`excluded.prerequisites`),
        steps: sql.raw(`excluded.steps`),
        documents: sql.raw(`excluded.documents`),
        thaId: sql.raw(`excluded.tha_id`),
        code: sql.raw(`excluded.code`),
        icon: sql.raw(`excluded.icon`),
        serviceUrl: sql.raw(`excluded.service_url`),
        manualUrl: sql.raw(`excluded.manual_url`),
        isActive: sql.raw(`excluded.is_active`),
        sortOrder: sql.raw(`excluded.sort_order`),
      },
    });

  // Corporate homepage content — single fixed row (like web_config).
  await db
    .insert(corporateContent)
    .values({ id: "default", content: mockCorporateContent })
    .onConflictDoNothing();
}

/**
 * The organisation's internal divisions (กอง/สำนัก) — the RBAC scoping unit
 * for ITA document ownership (plan §7.3). The four divisions mirror the mock
 * dataset's job postings / procurement notices. Idempotent: inserts skip
 * existing `code`s; documents then get an owning department only when they
 * don't have one yet (production edits are never overwritten).
 */
const SEED_DEPARTMENTS: {
  code: string;
  name: LocalizedText;
  description: string;
}[] = [
  {
    code: "OFFICE",
    name: { th: "สำนักงานปลัด", en: "Office of the Permanent Secretary" },
    description: "Policy, HR administration and general affairs.",
  },
  {
    code: "FINANCE",
    name: { th: "กองคลัง", en: "Finance Division" },
    description: "Budget, treasury and procurement (O11–O17).",
  },
  {
    code: "PUBLIC_WORKS",
    name: { th: "กองช่าง", en: "Public Works Division" },
    description: "Infrastructure, construction and public utilities.",
  },
  {
    code: "PUBLIC_HEALTH",
    name: { th: "กองสาธารณสุขและสิ่งแวดล้อม", en: "Public Health & Environment Division" },
    description: "Public health services and environmental management.",
  },
];

/**
 * Demo e-service usage statistics (ITA/OIT §3.4) — monthly counters spread
 * across the current and previous calendar year so the report
 * (`/admin/eservices/statistics`) shows both views. Inserted with
 * `onConflictDoNothing` on the (service, year, month) unique index, so
 * re-running never overwrites counters that real visitors have produced.
 */
const DEMO_ESERVICE_STATS: Array<{
  serviceId: string;
  year: number;
  month: number;
  clicks: number;
  manual: number;
}> = [
  // Current year (2026) — Jan … Aug (Aug is a partial month).
  { serviceId: "es-01", year: 2026, month: 1, clicks: 120, manual: 14 },
  { serviceId: "es-01", year: 2026, month: 2, clicks: 98, manual: 11 },
  { serviceId: "es-01", year: 2026, month: 3, clicks: 132, manual: 18 },
  { serviceId: "es-01", year: 2026, month: 4, clicks: 85, manual: 9 },
  { serviceId: "es-01", year: 2026, month: 5, clicks: 96, manual: 12 },
  { serviceId: "es-01", year: 2026, month: 6, clicks: 110, manual: 15 },
  { serviceId: "es-01", year: 2026, month: 7, clicks: 124, manual: 16 },
  { serviceId: "es-01", year: 2026, month: 8, clicks: 45, manual: 6 },
  { serviceId: "es-02", year: 2026, month: 1, clicks: 40, manual: 5 },
  { serviceId: "es-02", year: 2026, month: 2, clicks: 36, manual: 4 },
  { serviceId: "es-02", year: 2026, month: 3, clicks: 52, manual: 7 },
  { serviceId: "es-02", year: 2026, month: 4, clicks: 30, manual: 3 },
  { serviceId: "es-02", year: 2026, month: 5, clicks: 38, manual: 5 },
  { serviceId: "es-02", year: 2026, month: 6, clicks: 44, manual: 6 },
  { serviceId: "es-02", year: 2026, month: 7, clicks: 41, manual: 5 },
  { serviceId: "es-02", year: 2026, month: 8, clicks: 18, manual: 2 },
  { serviceId: "es-03", year: 2026, month: 1, clicks: 25, manual: 3 },
  { serviceId: "es-03", year: 2026, month: 2, clicks: 30, manual: 4 },
  { serviceId: "es-03", year: 2026, month: 5, clicks: 22, manual: 3 },
  { serviceId: "es-03", year: 2026, month: 6, clicks: 28, manual: 4 },
  { serviceId: "es-03", year: 2026, month: 8, clicks: 10, manual: 2 },
  { serviceId: "es-05", year: 2026, month: 3, clicks: 18, manual: 2 },
  { serviceId: "es-05", year: 2026, month: 4, clicks: 14, manual: 2 },
  { serviceId: "es-05", year: 2026, month: 7, clicks: 20, manual: 3 },
  { serviceId: "es-08", year: 2026, month: 2, clicks: 60, manual: 45 },
  { serviceId: "es-08", year: 2026, month: 6, clicks: 55, manual: 40 },
  { serviceId: "es-09", year: 2026, month: 1, clicks: 12, manual: 8 },
  { serviceId: "es-09", year: 2026, month: 7, clicks: 15, manual: 10 },
  // Previous year (2025) — a few months so the year switcher has history.
  { serviceId: "es-01", year: 2025, month: 9, clicks: 88, manual: 10 },
  { serviceId: "es-01", year: 2025, month: 10, clicks: 102, manual: 12 },
  { serviceId: "es-01", year: 2025, month: 11, clicks: 94, manual: 11 },
  { serviceId: "es-01", year: 2025, month: 12, clicks: 118, manual: 14 },
  { serviceId: "es-02", year: 2025, month: 11, clicks: 33, manual: 4 },
  { serviceId: "es-02", year: 2025, month: 12, clicks: 37, manual: 5 },
  { serviceId: "es-08", year: 2025, month: 12, clicks: 48, manual: 35 },
];

export async function seedEServiceStats(): Promise<void> {
  const db = getDb();
  await db
    .insert(eServiceStats)
    .values(
      DEMO_ESERVICE_STATS.map((stat) => ({
        serviceId: stat.serviceId,
        year: stat.year,
        month: stat.month,
        clickCount: stat.clicks,
        manualCount: stat.manual,
      })),
    )
    .onConflictDoNothing({
      target: [eServiceStats.serviceId, eServiceStats.year, eServiceStats.month],
    });
}

export async function seedGovernance(): Promise<void> {
  const db = getDb();

  // Divisions — keep a stable code → id lookup for RBAC scoping.
  const rows = await db
    .insert(departments)
    .values(SEED_DEPARTMENTS)
    .onConflictDoNothing({ target: departments.code })
    .returning({ code: departments.code, id: departments.id });

  const idsByCode = new Map<string, string>(
    rows.map((row) => [row.code, row.id]),
  );

  // Departments that already existed keep their id; look them up for any code
  // the insert skipped.
  const existing = await db
    .select({ code: departments.code, id: departments.id })
    .from(departments)
    .where(
      sql`${departments.code} IN (${SEED_DEPARTMENTS.map((d) => d.code).join(",")})`,
    );
  existing.forEach((row) => idsByCode.set(row.code, row.id));
  void idsByCode;
}

/** Creates the admin account (if missing) and promotes it to role `superAdmin`. */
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
        // Additional user fields (username plugin) go through `data` for the
        // admin create-user endpoint in better-auth 1.6.x.
        data: { username: ADMIN_USERNAME },
        role: "superAdmin",
      },
    });
    console.log(`Created admin account "${user.email}".`);
  } else {
    console.log(`Admin account "${ADMIN_EMAIL}" already exists — skipped.`);
  }

  // `createUser` doesn't verify the email (no email-verification flow here)
  // — mark the seeded admin as verified so sign-in is unconditional. The
  // role set here is `superAdmin` (RBAC: src/lib/auth-permissions.ts). Also
  // backfill the username on pre-username installs so sign-in with the
  // username works on existing databases too.
  await db
    .update(users)
    .set({
      role: "superAdmin",
      emailVerified: true,
      username: sql`coalesce(${users.username}, ${ADMIN_USERNAME})`,
    })
    .where(sql`lower(${users.email}) = lower(${ADMIN_EMAIL})`);
}

async function main() {
  const db = getDb();
  // Production (`NODE_ENV=production`) seeds **only what the ITA/OIT
  // evaluation needs**: site identity + theme, the admin account, the ITA
  // indicators / disclosure records, and the portal structure (navigation +
  // pages). The demo conveniences — mock news/e-GP/e-services/corporate
  // content, e-service usage-stat rows and the e-approval demo workflow
  // (with its sample document + audit trail) — are skipped so a fresh
  // production DB carries no placeholder data.
  const isProduction = process.env.NODE_ENV === "production";
  await seedWebConfig();
  await seedWebSettings();
  await seedAdmin();
  // Departments first — the document-assignment step below needs their ids.
  await seedGovernance();
  // ITA documents / indicators / disclosure posts — before general content.
  await seedIta();
  if (!isProduction) {
    await seedContent();
    // E-service usage stats — after content so the FK targets exist.
    await seedEServiceStats();
  }
  // Navigation + pages (portal structure the evaluation links to).
  await seedNavigation();
  await seedPages();
  await seedTiptapPages();
  await seedThemeSettings();
  if (!isProduction) {
    // e-approval demo data (refactorCode/schema.md §1–§2, §4–§5).
    const [admin] = await db
      .select({ id: users.id })
      .from(users)
      .where(sql`lower(${users.email}) = lower(${ADMIN_EMAIL})`)
      .limit(1);
    await seedApproval(admin?.id ?? "");
  }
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
