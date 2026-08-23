/**
 * OpenITA — Navigation service (site nav links + breadcrumbs + admin nav).
 *
 * Extracted from `data-service.ts` — provides the main navigation tree
 * from `sys_navigation`, breadcrumbs, and the admin nav-items list.
 */

import { cache } from "react";
import { unstable_cache } from "next/cache";

import type { SysNavigationRow } from "@/db/schema/navigation";
import type { NavLink } from "../nav-link";
import { navUrl, siteUrl } from "../nav-url";
import { getLocalizedText } from "../i18n-utils";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";
import { queryOr } from "./_shared";

/* --------------------------------------------------------------------------
   DB query helpers
   -------------------------------------------------------------------------- */

async function querySysNavigation(): Promise<SysNavigationRow[]> {
  if (!process.env.DATABASE_URL) return [];
  const [{ sysNavigation }, { getDb }, { asc, eq }] = await Promise.all([
    import("@/db/schema/navigation"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  return db
    .select()
    .from(sysNavigation)
    .where(eq(sysNavigation.isActive, true))
    .orderBy(asc(sysNavigation.sortOrder));
}

/** Request-scoped `sys_navigation` rows (React `cache` — one query per render pass). */
const getCachedNavRows = cache(async (): Promise<SysNavigationRow[]> => {
  return queryNavRowsCached();
});

/** Cross-request `sys_navigation` rows — cached with the `nav` tag. */
const queryNavRowsCached = unstable_cache(
  () => queryOr(() => querySysNavigation(), []),
  ["sys-navigation-rows"],
  { tags: ["nav"], revalidate: 60 },
);

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */

/**
 * Ensure a nav href carries the locale prefix. External URLs (http/https),
 * anchors (#) and the bare root (/) are left untouched; everything else
 * (e.g. "/ita", "/news/abc") gets `/${lang}` prepended so Next.js can
 * route to the correct `[lang]` segment.
 */
function prefixLocale(href: string, lang: Locale): string {
  if (
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("#") ||
    href === "/"
  ) {
    return href;
  }
  // Already has the locale prefix — skip.
  if (href.startsWith(`/${lang}/`) || href === `/${lang}`) return href;
  return siteUrl(href, lang);
}

/* --------------------------------------------------------------------------
   Public API
   -------------------------------------------------------------------------- */

/**
 * Main navigation for the public chrome — reads the DB-backed menu tree from
 * `sys_navigation`. Falls back to the static `getNavLinks()` when the table
 * has no active rows. Only `is_active` rows, ordered by `sort_order`, with
 * `parent_id` nesting into children.
 */
export async function getSiteNavLinks(
  lang: Locale,
  dict: Dictionary,
): Promise<NavLink[]> {
  const { getNavLinks } = await import("../nav-link");
  const rows = await getCachedNavRows();
  if (rows.length === 0) return getNavLinks(lang, dict);

  const build = (row: SysNavigationRow): NavLink => ({
    href: prefixLocale(
      (row.internalUrl ?? row.externalUrl ?? "#") as string,
      lang,
    ),
    label: getLocalizedText(row.navTitle, lang),
    icon: row.icon ?? undefined,
    children: rows
      .filter((child) => child.parentId === row.id)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(build),
  });

  return rows
    .filter((row) => row.parentId === null)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(build);
}

/**
 * Breadcrumb trail for a public path, derived from the `sys_navigation`
 * hierarchy. Walks the cached nav tree and returns the chain of ancestors
 * whose href prefixes the pathname.
 */
export async function getSiteNavBreadcrumb(
  pathname: string,
  lang: Locale,
  dict: Dictionary,
): Promise<{ label: string; href: string }[]> {
  const links = await getSiteNavLinks(lang, dict);
  const home: { label: string; href: string } = {
    label: dict.nav.home,
    href: navUrl("home", lang),
  };

  const matched: { label: string; href: string }[] = [];
  const walk = (items: NavLink[], parents: NavLink[]): boolean => {
    for (const item of items) {
      const chain = [...parents, item];
      if (item.href === pathname) {
        matched.push(...chain);
        return true;
      }
      if (item.href !== "/" && pathname.startsWith(`${item.href}/`)) {
        if (item.children?.length && walk(item.children, chain)) return true;
        matched.push(...chain);
        return true;
      }
      if (item.children?.length && walk(item.children, chain)) return true;
    }
    return false;
  };

  walk(links, []);
  if (matched.length === 0) return [home];
  return [home, ...matched];
}

/**
 * Every `sys_navigation` row for the admin editor — including inactive and
 * nested ones, ordered by `sort_order`.
 */
export async function getNavItemsForAdmin(): Promise<SysNavigationRow[]> {
  if (!process.env.DATABASE_URL) return [];
  const [{ sysNavigation }, { getDb }, { asc }] = await Promise.all([
    import("@/db/schema/navigation"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  return db
    .select()
    .from(sysNavigation)
    .orderBy(asc(sysNavigation.sortOrder));
}
