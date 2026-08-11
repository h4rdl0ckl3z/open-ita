import type { ItaCategory } from "@/types/open-ita";
import type { Dictionary } from "@/i18n/request";

/** Canonical display order for document categories. */
export const CATEGORY_ORDER: ItaCategory[] = [
  "policy",
  "procurement",
  "hr",
  "budget",
];

export function isItaCategory(value: string): value is ItaCategory {
  return (CATEGORY_ORDER as readonly string[]).includes(value);
}

/** Localized label for a document category (from the `quick` dictionary section). */
export function categoryLabel(
  dict: Dictionary,
  category: ItaCategory,
): string {
  return dict.quick[category].title;
}

/** Lowercase URL slug for an ITA code (e.g. "O14" → "o14"). */
export function itaCodeSlug(code: string): string {
  return code.toLowerCase();
}
