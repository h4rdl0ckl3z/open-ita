import { createElement } from "react";
import {
  BookOpen,
  Briefcase,
  Building2,
  CreditCard,
  FileBadge,
  HeartHandshake,
  Megaphone,
  MessageSquareWarning,
  Radar,
  Receipt,
  Search,
  Trash2,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { EServiceCategory } from "@/types/open-ita";
import type { Dictionary } from "@/i18n/request";

/**
 * Icon per e-Service `icon` key (the `e_services.icon` column, e-services.md
 * §2 — e.g. "receipt", "building"). Keys mirror the lucide icon names used
 * in the seed/mock dataset; unknown keys fall through to the slug map.
 */
const ESERVICE_ICON_BY_KEY: Record<string, LucideIcon> = {
  receipt: Receipt,
  trash: Trash2,
  heart: HeartHandshake,
  megaphone: Megaphone,
  briefcase: Briefcase,
  building: Building2,
  search: Search,
  "credit-card": CreditCard,
  book: BookOpen,
};

/**
 * Icon per e-Service slug for icon-tile grids (homepage quick access). The
 * fallback (`BookOpen`) keeps unknown/added services rendering correctly.
 */
const ESERVICE_ICON_BY_SLUG: Record<string, LucideIcon> = {
  "tax-payment": Receipt,
  "waste-fee": Trash2,
  "welfare-registration": Users,
  "requests-complaints": MessageSquareWarning,
  "business-license": FileBadge,
  "building-permit": Building2,
  "track-application": Radar,
  "online-payment": CreditCard,
  "service-manuals": BookOpen,
};

/**
 * Lucide icon for an e-Service — prefers the persisted `icon` key
 * (`e_services.icon`), falls back to the slug map, then a generic book icon.
 */
export function getEServiceIcon(
  icon?: string | null,
  slug?: string,
): LucideIcon {
  if (icon && ESERVICE_ICON_BY_KEY[icon]) return ESERVICE_ICON_BY_KEY[icon];
  if (slug && ESERVICE_ICON_BY_SLUG[slug]) return ESERVICE_ICON_BY_SLUG[slug];
  return BookOpen;
}

/**
 * Renders an e-Service's lucide icon (from the `icon` key or slug) — a
 * module-level component so the dynamic lookup is not re-created during
 * render (react-hooks/static-components).
 */
export function EServiceIcon({
  icon,
  slug,
  className,
}: {
  icon?: string | null;
  slug?: string;
  className?: string;
}) {
  // createElement (not JSX) keeps the dynamic lookup off the render body,
  // so the icon resolution never counts as a component re-created during
  // render (react-hooks/static-components).
  return createElement(getEServiceIcon(icon, slug), {
    className,
    "aria-hidden": true,
  });
}

/** Canonical display order for e-Service groups (LAO menu structure). */
export const ESERVICE_CATEGORY_ORDER: EServiceCategory[] = [
  "citizen",
  "business",
  "tracking",
];

/**
 * Slugs of the e-Services shown in the homepage "Popular services" quick
 * access grid, in display order (e-Service Design Guideline #1: the most
 * used services stay above the fold). Unknown slugs are skipped safely.
 */
export const POPULAR_ESERVICE_SLUGS: string[] = [
  "tax-payment",
  "waste-fee",
  "welfare-registration",
  "requests-complaints",
  "business-license",
  "track-application",
];

export function isEServiceCategory(value: string): value is EServiceCategory {
  return (ESERVICE_CATEGORY_ORDER as readonly string[]).includes(value);
}

/** Localized label for an e-Service group (from the `eservices` dictionary section). */
export function eserviceCategoryLabel(
  dict: Dictionary,
  category: EServiceCategory,
): string {
  return dict.eservices[category].title;
}
