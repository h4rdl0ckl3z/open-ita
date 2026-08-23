/**
 * OpenITA — e-Services grouping helpers (LAO menu structure).
 *
 * Canonical display order, guards and localized labels for the three
 * e-Service groups (`citizen | business | tracking`) plus the homepage
 * "Popular services" selection. Kept in its own module so the grouping rules
 * for the /eservices landing page stay together with the other e-service
 * lib helpers (icons, citizen manual).
 */
import type { EServiceCategory } from "@/types/open-ita";
import type { Dictionary } from "@/i18n/request";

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

/** Type guard for the three e-Service category keys. */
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
