import type { EServiceCategory } from "@/types/open-ita";
import type { Dictionary } from "@/i18n/request";

/** Canonical display order for e-Service groups (LAO menu structure). */
export const ESERVICE_CATEGORY_ORDER: EServiceCategory[] = [
  "citizen",
  "business",
  "tracking",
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
