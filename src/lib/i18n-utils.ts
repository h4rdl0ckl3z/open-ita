/**
 * OpenITA — Multi-language helpers (`refactorCode/example_code.md` §2).
 *
 * `LocalizedText` is defined once in `src/types/open-ita.ts` (the domain
 * types module) and re-exported here so UI/API layers can resolve it without
 * importing the type module directly.
 */
import type { LocalizedText } from "@/types/open-ita";

export type { LocalizedText };

/**
 * Safely resolves a localized value for the active locale.
 *
 * Accepts a full `LocalizedText` object, a plain string (returned as-is —
 * e.g. content already resolved server-side), or `null`/`undefined`
 * (returns `""`). Unknown locales fall back to `th`, and a missing `en`
 * value falls back to the `th` entry — Thai is the platform's default
 * locale, so no value can ever render empty when the Thai entry exists.
 *
 * @example
 * getLocalizedText({ th: "ข่าว", en: "News" }, "en") // => "News"
 * getLocalizedText("News", "en")                    // => "News"
 * getLocalizedText(undefined, "th")                 // => ""
 */
export function getLocalizedText(
  textObj?: LocalizedText | string | null,
  lang: string = "th",
): string {
  if (!textObj) return "";
  if (typeof textObj === "string") return textObj;

  const currentLang = lang === "en" ? "en" : "th";
  return textObj[currentLang] || textObj.th || "";
}
