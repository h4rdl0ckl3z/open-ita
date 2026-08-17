import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";
import type { ItaGroup } from "@/types/ita";
import { navUrl } from "./nav-url";

/** ITA indicator groups, in canonical NACC order (O1–O41). */
export const ITA_GROUP_ORDER: ItaGroup[] = [
  "basic",
  "procurement",
  "hr",
  "integrity",
];

export interface NavLink {
  href: string;
  label: string;
  /** Lucide icon key from `sys_navigation.icon` (rendered by the bottom nav). */
  icon?: string;
  /** Optional sub-links — rendered as a dropdown (desktop header), an
   *  expandable disclosure (mobile sheet) and flattened in the footer and
   *  sitemap. */
  children?: NavLink[];
}

/**
 * Localized main navigation links — shared by the desktop header, the mobile
 * sheet, the bottom nav, the footer and the sitemap. The ITA entry is a
 * dropdown (desktop) with the transparency portal (/ita-portal), the
 * documents hub (/ita) and the assessment reports (/ita-reports); on mobile
 * the same children are shown as an expandable submenu. Every href comes from
 * `navUrl()` in `./nav-url`.
 */
export function getNavLinks(lang: Locale, dict: Dictionary): NavLink[] {
  return [
    { href: navUrl("home", lang), label: dict.nav.home },
    { href: navUrl("eservices", lang), label: dict.nav.eservices },
    {
      href: navUrl("itaPortal", lang),
      label: dict.nav.ita,
      children: [
        { href: navUrl("itaPortal", lang), label: dict.nav.itaPortal },
        { href: navUrl("ita", lang), label: dict.nav.itaDocuments },
        { href: navUrl("itaEvaluation", lang), label: dict.nav.itaEvaluation },
        { href: navUrl("itaReports", lang), label: dict.nav.itaReports },
      ],
    },
    { href: navUrl("news", lang), label: dict.nav.news },
    { href: navUrl("egp", lang), label: dict.nav.egp },
    { href: navUrl("contact", lang), label: dict.nav.contact },
  ];
}

/**
 * Active-state matching shared by the desktop nav, the mobile sheet and the
 * bottom nav. Real routes highlight on exact path or child path (/ita,
 * /ita/o33, /ita-portal); the home link matches the exact home route;
 * homepage anchors (#contact) stay unhighlighted. A parent link with
 * `children` also highlights when any of its children is active, so the ITA
 * dropdown stays lit on both /ita and /ita-portal.
 */
export function isNavLinkActive(
  href: string,
  pathname: string,
  lang: Locale,
  children?: NavLink[],
): boolean {
  if (children?.some((child) => isNavLinkActive(child.href, pathname, lang))) {
    return true;
  }
  if (href === navUrl("home", lang)) return pathname === `/${lang}`;
  if (href.includes("#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}
