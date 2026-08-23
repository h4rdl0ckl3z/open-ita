/**
 * OpenITA — Pages service (Tiptap pages + Craft.js dynamic pages + internal URLs).
 *
 * Extracted from `data-service.ts` — provides CRUD for Tiptap and Craft.js
 * pages, plus the admin internal-URL picker options.
 */

import { unstable_cache } from "next/cache";

import { mockDynamicPages } from "@/data/mock-data";
import type { LocalizedText } from "@/types/open-ita";
import type { DynamicBlock } from "@/db/schema/navigation";
import type { PagesRow } from "@/db/schema/pages";
import { IS_DEMO_MODE, queryOr } from "./_shared";
import { getLocalizedText } from "../i18n-utils";
import type { Locale } from "@/i18n/config";

/* --------------------------------------------------------------------------
   Types
   -------------------------------------------------------------------------- */

/** Public shape of a `dynamic_pages` row (Craft.js layout + block fallback). */
export interface DynamicPageContent {
  slug: string;
  title: LocalizedText;
  metaDescription?: LocalizedText;
  layoutNodes: Record<string, unknown>;
  contentBlocks: DynamicBlock[];
  isPublished: boolean;
}

/** One selectable internal-URL option in the admin URL pickers. */
export interface InternalUrlOption {
  value: string;
  label: string;
  group: "routes" | "pages" | "dynamic";
}

/* --------------------------------------------------------------------------
   Constants
   -------------------------------------------------------------------------- */

const FIXED_INTERNAL_ROUTES: Array<{
  value: string;
  label: { th: string; en: string };
}> = [
  { value: "/", label: { th: "หน้าแรก", en: "Home" } },
  { value: "/news", label: { th: "ข่าวสาร", en: "News" } },
  { value: "/eservices", label: { th: "บริการออนไลน์", en: "e-Services" } },
  { value: "/e-gp", label: { th: "จัดซื้อจัดจ้าง", en: "Procurement" } },
  { value: "/ita-portal", label: { th: "พอร์ทัล ITA", en: "ITA Portal" } },
  { value: "/ita", label: { th: "ตัวชี้วัด ITA", en: "ITA indicators" } },
  {
    value: "/ita/evaluation",
    label: { th: "ประเมิน ITA รายปี", en: "Yearly ITA evaluation" },
  },
  { value: "/ita-reports", label: { th: "รายงาน ITA", en: "ITA reports" } },
  { value: "/#contact", label: { th: "ติดต่อเรา", en: "Contact" } },
];

/* --------------------------------------------------------------------------
   DB query helpers
   -------------------------------------------------------------------------- */

async function queryDynamicPageBySlug(
  slug: string,
): Promise<DynamicPageContent | undefined> {
  const [{ dynamicPages }, { getDb }, { eq }] = await Promise.all([
    import("@/db/schema/navigation"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const [row] = await db
    .select()
    .from(dynamicPages)
    .where(eq(dynamicPages.slug, slug))
    .limit(1);
  if (!row || !row.isPublished) return undefined;
  return {
    slug: row.slug,
    title: row.title,
    metaDescription: row.metaDescription ?? undefined,
    layoutNodes: row.layoutNodes,
    contentBlocks: row.contentBlocks,
    isPublished: row.isPublished,
  };
}

/** Cross-request `dynamic_pages` lookup — cached with the `pages` tag. */
const queryDynamicPageBySlugCached = (slug: string) =>
  unstable_cache(
    () => queryOr(() => queryDynamicPageBySlug(slug), undefined),
    ["dynamic-page", slug],
    { tags: ["pages"], revalidate: 60 },
  )();

/** Cross-request `pages` lookup — cached with the `pages` tag. */
const getPageBySlugCached = (slug: string) =>
  unstable_cache(
    () =>
      queryOr(async () => {
        const [{ pages }, { getDb }, { eq }] = await Promise.all([
          import("@/db/schema/pages"),
          import("@/db"),
          import("drizzle-orm"),
        ]);
        const db = getDb();
        const rows = await db
          .select()
          .from(pages)
          .where(eq(pages.slug, slug))
          .limit(1);
        return rows[0];
      }, undefined),
    ["tiptap-page", slug],
    { tags: ["pages"], revalidate: 60 },
  )();

/* --------------------------------------------------------------------------
   Public API — Tiptap Pages
   -------------------------------------------------------------------------- */

/** All Tiptap pages (`pages` table) for the admin page editor listing. */
export async function getPages(): Promise<PagesRow[]> {
  if (!process.env.DATABASE_URL) return [];

  const [{ pages }, { getDb }, { asc }] = await Promise.all([
    import("@/db/schema/pages"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  return queryOr(() => db.select().from(pages).orderBy(asc(pages.slug)), []);
}

/** One Tiptap page by slug (admin editor load). */
export async function getPageBySlug(
  slug: string,
): Promise<PagesRow | undefined> {
  if (!process.env.DATABASE_URL) return undefined;
  return getPageBySlugCached(slug);
}

/* --------------------------------------------------------------------------
   Public API — Craft.js Dynamic Pages
   -------------------------------------------------------------------------- */

/** All Craft.js dynamic pages (admin list — includes unpublished rows). */
export async function getDynamicPages(): Promise<
  import("@/db/schema/navigation").DynamicPageRow[]
> {
  if (!process.env.DATABASE_URL) return [];

  const [{ dynamicPages }, { getDb }, { asc }] = await Promise.all([
    import("@/db/schema/navigation"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  return queryOr(() => db.select().from(dynamicPages).orderBy(asc(dynamicPages.slug)), []);
}

/** One Craft.js dynamic page by slug for the admin editor (no publish filter). */
export async function getDynamicPageForAdmin(
  slug: string,
): Promise<import("@/db/schema/navigation").DynamicPageRow | undefined> {
  if (!process.env.DATABASE_URL) return undefined;

  const [{ dynamicPages }, { getDb }, { eq }] = await Promise.all([
    import("@/db/schema/navigation"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const rows = await db
    .select()
    .from(dynamicPages)
    .where(eq(dynamicPages.slug, slug))
    .limit(1);
  return rows[0];
}

/** A single published dynamic page by slug (DB-first, mock fallback). */
export async function getDynamicPageBySlug(
  slug: string,
): Promise<DynamicPageContent | undefined> {
  if (process.env.DATABASE_URL) {
    const page = await queryDynamicPageBySlugCached(slug);
    if (page) return page;
  }
  if (IS_DEMO_MODE) {
    const page = mockDynamicPages.find(
      (entry) => entry.slug === slug && entry.isPublished,
    );
    if (page) return page;
  }
  return undefined;
}

/* --------------------------------------------------------------------------
   Public API — Internal URL Options
   -------------------------------------------------------------------------- */

/**
 * Every internal URL an admin can link to — fixed site routes plus
 * Tiptap and Craft.js page slugs, localized for the current admin language.
 */
export async function getInternalUrlOptions(
  lang: Locale,
): Promise<InternalUrlOption[]> {
  const routes: InternalUrlOption[] = FIXED_INTERNAL_ROUTES.map((route) => ({
    value: route.value,
    label: route.label[lang] ?? route.label.th,
    group: "routes" as const,
  }));

  if (!process.env.DATABASE_URL) return routes;

  const [{ pages }, { dynamicPages }, { getDb }, { asc }] =
    await Promise.all([
      import("@/db/schema/pages"),
      import("@/db/schema/navigation"),
      import("@/db"),
      import("drizzle-orm"),
    ]);
  const db = getDb();
  const [pageRows, dynamicRows] = await Promise.all([
    db.select().from(pages).orderBy(asc(pages.slug)),
    db.select().from(dynamicPages).orderBy(asc(dynamicPages.slug)),
  ]);

  const seen = new Set(routes.map((route) => route.value));
  const result = [...routes];
  const push = (value: string, title: LocalizedText, group: "pages" | "dynamic") => {
    if (seen.has(value)) return;
    seen.add(value);
    result.push({
      value,
      label: getLocalizedText(title, lang),
      group,
    });
  };
  for (const page of pageRows) push(`/${page.slug}`, page.title, "pages");
  for (const page of dynamicRows) push(`/${page.slug}`, page.title, "dynamic");
  return result;
}
