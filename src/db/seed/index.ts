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
  eServices,
  itaDocuments,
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
import type { ItaCategory, LocalizedText } from "@/types/open-ita";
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

/** Owning division per ITA document category (only used for the seed default). */
const DEPARTMENT_BY_CATEGORY: Record<ItaCategory, string> = {
  policy: "OFFICE",
  procurement: "FINANCE",
  hr: "OFFICE",
  budget: "FINANCE",
};

export async function seedGovernance(): Promise<void> {
  const db = getDb();

  // Divisions — keep a stable code → id lookup for the document assignment.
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

  // Give unassigned documents their default owning division (per category).
  for (const [category, code] of Object.entries(DEPARTMENT_BY_CATEGORY)) {
    const departmentId = idsByCode.get(code);
    if (!departmentId) continue;
    await db
      .update(itaDocuments)
      .set({ departmentId })
      .where(
        sql`${itaDocuments.category} = ${category} AND ${itaDocuments.departmentId} IS NULL`,
      );
  }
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
        role: "superAdmin",
      },
    });
    console.log(`Created admin account "${user.email}".`);
  } else {
    console.log(`Admin account "${ADMIN_EMAIL}" already exists — skipped.`);
  }

  // `createUser` doesn't verify the email (no email-verification flow here)
  // — mark the seeded admin as verified so sign-in is unconditional. The
  // role set here is `superAdmin` (RBAC: src/lib/auth-permissions.ts).
  await db
    .update(users)
    .set({ role: "superAdmin", emailVerified: true })
    .where(sql`lower(${users.email}) = lower(${ADMIN_EMAIL})`);
}

async function main() {
  const db = getDb();
  await seedWebConfig();
  await seedWebSettings();
  await seedAdmin();
  // Departments first — the document-assignment step below needs their ids.
  await seedGovernance();
  // ITA documents / indicators / disclosure posts — before general content.
  await seedIta();
  await seedContent();
  // Navigation + e-approval demo data (refactorCode/schema.md §1–§2, §4–§5).
  await seedNavigation();
  await seedPages();
  await seedTiptapPages();
  await seedThemeSettings();
  const [admin] = await db
    .select({ id: users.id })
    .from(users)
    .where(sql`lower(${users.email}) = lower(${ADMIN_EMAIL})`)
    .limit(1);
  await seedApproval(admin?.id ?? "");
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
