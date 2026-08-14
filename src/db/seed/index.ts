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
import { departments } from "@/db/schema/governance";
import { webConfig } from "@/db/schema/settings";
import { users } from "@/db/schema/auth-schema";
import type {
  ItaCategory,
  ItaPostContent,
  LocalizedText,
  RichTextJson,
} from "@/types/open-ita";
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
/** Build a starter Tiptap doc (heading + intro paragraph) for seed content. */
function buildPostDoc(lang: "th" | "en", title: string, category: string): RichTextJson {
  const intro =
    lang === "th"
      ? `เอกสารและข้อมูลตามตัวชี้วัดนี้เปิดเผยตามเกณฑ์การประเมินคุณธรรมและความโปร่งใสของหน่วยงานภาครัฐ (ITA) ประจำปีงบประมาณ พ.ศ. 2569 หมวด ${category} เนื้อหานี้แก้ไขได้จากตัวแก้ไข Tiptap ในส่วนผู้ดูแลระบบ`
      : `Documents and data under this indicator are disclosed per the NACC Integrity and Transparency Assessment (ITA) criteria for fiscal year 2569 (2026), category: ${category}. This body is editable from the Tiptap editor in the admin area.`;
  return {
    type: "doc",
    content: [
      { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: title }] },
      { type: "paragraph", content: [{ type: "text", text: intro }] },
    ],
  };
}

/**
 * Fills the Tiptap `content` column for documents that don't have one yet
 * (idempotent — production edits are never overwritten).
 */
export async function seedItaContent(): Promise<void> {
  const db = getDb();

  const rows = await db
    .select({ id: itaDocuments.id, title: itaDocuments.title, category: itaDocuments.category })
    .from(itaDocuments)
    .where(sql`${itaDocuments.content} IS NULL`);

  if (rows.length === 0) {
    console.log("All ITA documents already have rich content — skipped.");
    return;
  }
  const categoryLabel: Record<ItaCategory, string> = {
    policy: "นโยบายและแผน",
    procurement: "การจัดซื้อจัดจ้าง",
    hr: "การบริหารงานบุคคล",
    budget: "งบประมาณและการเงิน",
  };
  for (const row of rows) {
    const content: ItaPostContent = {
      th: buildPostDoc("th", row.title.th, categoryLabel[row.category]),
      en: buildPostDoc("en", row.title.en, row.category),
    };
    await db
      .update(itaDocuments)
      .set({ content })
      .where(sql`${itaDocuments.id} = ${row.id}`);
  }
  console.log(`Seeded Tiptap content for ${rows.length} ITA documents.`);
}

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
  await seedWebConfig();
  await seedAdmin();
  // Departments first — the document-assignment step below needs their ids.
  await seedGovernance();
  await seedContent();
  await seedItaContent();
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
