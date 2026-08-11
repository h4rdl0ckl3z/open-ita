/**
 * OpenITA — Accessibility preference helpers.
 * Shared between the server layout (pre-paint init script) and the client
 * `AccessibilityControls` so both read the same storage key and derive the
 * same values.
 *
 * Preferences are stored under `A11Y_STORAGE_KEY` and applied to `<html>`:
 * - `data-font-scale="sm|md|lg"` — relative text size (see globals.css)
 * - `.high-contrast` class — WCAG-friendly high contrast overrides
 */

export const A11Y_STORAGE_KEY = "openita-a11y";

export const A11Y_CHANGE_EVENT = "openita-a11y-change";

export type FontScale = "sm" | "md" | "lg";

export interface A11yPrefs {
  fontScale: FontScale;
  highContrast: boolean;
}

export const DEFAULT_A11Y_PREFS: A11yPrefs = {
  fontScale: "md",
  highContrast: false,
};

/** Read preferences from localStorage (falls back to defaults on error). */
export function readA11yPrefs(): A11yPrefs {
  try {
    const raw = localStorage.getItem(A11Y_STORAGE_KEY);
    if (!raw) return DEFAULT_A11Y_PREFS;
    const parsed = JSON.parse(raw) as Partial<A11yPrefs>;
    const fontScale: FontScale =
      parsed.fontScale === "sm" || parsed.fontScale === "lg"
        ? parsed.fontScale
        : "md";
    return {
      fontScale,
      highContrast: parsed.highContrast === true,
    };
  } catch {
    return DEFAULT_A11Y_PREFS;
  }
}

/** Apply preferences to the document element (class + data attribute). */
export function applyA11yPrefs(prefs: A11yPrefs): void {
  document.documentElement.setAttribute("data-font-scale", prefs.fontScale);
  document.documentElement.classList.toggle(
    "high-contrast",
    prefs.highContrast,
  );
}

/** Persist preferences, apply them and notify other components/tabs. */
export function persistA11yPrefs(prefs: A11yPrefs): void {
  applyA11yPrefs(prefs);
  try {
    localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Persistence is best-effort; the classes still apply for this session.
  }
  window.dispatchEvent(new CustomEvent(A11Y_CHANGE_EVENT));
}

/**
 * Runs synchronously while the browser parses the HTML (before first paint),
 * so saved accessibility preferences apply with no flash. Mirrors the theme
 * init script pattern in `src/lib/theme.ts`.
 */
export const a11yInitScript = `(function(){try{var raw=localStorage.getItem("${A11Y_STORAGE_KEY}");if(!raw)return;var p=JSON.parse(raw);var d=document.documentElement;d.setAttribute("data-font-scale",p.fontScale==="sm"||p.fontScale==="lg"?p.fontScale:"md");if(p.highContrast===true)d.classList.add("high-contrast")}catch(e){}})()`;
