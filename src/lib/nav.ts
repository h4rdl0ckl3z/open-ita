import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

export interface NavLink {
  href: string;
  label: string;
}

/** Localized main navigation links — shared by the desktop header and the mobile sheet. */
export function getNavLinks(lang: Locale, dict: Dictionary): NavLink[] {
  return [
    { href: `/${lang}#top`, label: dict.nav.home },
    { href: `/${lang}/eservices`, label: dict.nav.eservices },
    { href: `/${lang}/ita`, label: dict.nav.ita },
    { href: `/${lang}#documents`, label: dict.nav.documents },
    { href: `/${lang}/news`, label: dict.nav.news },
    { href: `/${lang}#contact`, label: dict.nav.contact },
  ];
}

/**
 * Active-state matching shared by the desktop nav and the mobile sheet.
 * Real routes highlight on exact path or child path (/ita, /ita/o33); the
 * home link matches the exact home route; homepage anchors (#documents,
 * #contact) stay unhighlighted.
 */
export function isNavLinkActive(
  href: string,
  pathname: string,
  lang: Locale,
): boolean {
  if (href === `/${lang}#top`) return pathname === `/${lang}`;
  if (href.includes("#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}
