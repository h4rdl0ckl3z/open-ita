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
