import {
  BookOpen,
  Building2,
  CreditCard,
  FileBadge,
  MessageSquareWarning,
  Radar,
  Receipt,
  Trash2,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { EServiceCategory } from "@/types/open-ita";
import type { Dictionary } from "@/i18n/request";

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

/** Lucide icon for an e-Service slug (falls back to a generic book icon). */
export function getEServiceIcon(slug: string): LucideIcon {
  return ESERVICE_ICON_BY_SLUG[slug] ?? BookOpen;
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
