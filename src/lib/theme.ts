/**
 * OpenITA — Theme helpers.
 * Shared between the server layout (pre-paint init script) and the client
 * `ThemeToggle` so both read the same storage key and derive the same value.
 * The dark theme is activated by the `.dark` class on `<html>` (see
 * `src/app/globals.css`).
 */

export const THEME_STORAGE_KEY = "openita-theme";

/**
 * Runs synchronously while the browser parses the HTML (before first paint),
 * so a saved/system dark preference is applied with no flash. Mirrors the
 * logic in `ThemeToggle`'s `useLayoutEffect`.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;
