/** Name of the locale cookie read by the Better Auth i18n plugin. */
export const LOCALE_COOKIE = "lang";

/**
 * Persist the active locale in a root-scope cookie so the Better Auth i18n
 * plugin (`src/lib/auth-i18n.ts`, `localeCookie: "lang"`) returns auth
 * error messages in the same language the user is browsing in.
 * Lives in a plain module (not a component) so it is callable from effects
 * without tripping the React Compiler immutability rule.
 */
export function setLocaleCookie(lang: string): void {
  try {
    document.cookie = `${LOCALE_COOKIE}=${lang}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // Cookies unavailable (e.g. private mode) — auth errors will fall back
    // to the Accept-Language header detection.
  }
}
