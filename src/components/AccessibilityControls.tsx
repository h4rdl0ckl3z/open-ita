"use client";

import { useSyncExternalStore } from "react";
import { Contrast } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  A11Y_CHANGE_EVENT,
  A11Y_STORAGE_KEY,
  DEFAULT_A11Y_PREFS,
  applyA11yPrefs,
  persistA11yPrefs,
  readA11yPrefs,
  type A11yPrefs,
  type FontScale,
} from "@/lib/accessibility";
import type { Dictionary } from "@/i18n/request";

/** Re-render when preferences change in this tab or another one. */
function subscribe(onChange: () => void) {
  window.addEventListener(A11Y_CHANGE_EVENT, onChange);
  function onStorage(event: StorageEvent) {
    if (event.key !== null && event.key !== A11Y_STORAGE_KEY) return;
    // Mirror the persisted prefs onto <html> (the storage event fired in
    // another tab), then notify the store.
    applyA11yPrefs(readA11yPrefs());
    onChange();
  }
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(A11Y_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Serialized prefs — stable primitive snapshot for useSyncExternalStore. */
function getSnapshot(): string {
  return JSON.stringify(readA11yPrefs());
}

const SERVER_SNAPSHOT = JSON.stringify(DEFAULT_A11Y_PREFS);

const FONT_SCALES: FontScale[] = ["sm", "md", "lg"];

/**
 * Accessibility controls for the header: text size (A− / A / A+) and a high
 * contrast toggle. Preferences persist in localStorage and are applied to
 * `<html>` pre-paint (see src/lib/accessibility.ts).
 */
/**
 * Accessibility controls for the header and footer.
 * `variant="navy"` restyles the inactive buttons for dark/navy surfaces
 * (e.g. the footer utility bar), keeping the active state identical.
 */
export function AccessibilityControls({
  dict,
  variant = "default",
}: {
  dict: Dictionary;
  variant?: "default" | "navy";
}) {
  const prefs = JSON.parse(
    useSyncExternalStore(subscribe, getSnapshot, () => SERVER_SNAPSHOT),
  ) as A11yPrefs;

  const idle = cn(
    "transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
    variant === "navy"
      ? "border-white/20 bg-white/10 text-white/80 hover:border-white/40 hover:text-white"
      : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
  );

  function setFontScale(fontScale: FontScale) {
    persistA11yPrefs({ ...prefs, fontScale });
  }

  function toggleContrast() {
    persistA11yPrefs({ ...prefs, highContrast: !prefs.highContrast });
  }

  return (
    <div
      role="group"
      aria-label={dict.a11y.label}
      className="flex items-center gap-0.5"
    >
      {FONT_SCALES.map((scale) => (
        <button
          key={scale}
          type="button"
          onClick={() => setFontScale(scale)}
          aria-pressed={prefs.fontScale === scale}
          aria-label={
            scale === "sm"
              ? dict.a11y.small
              : scale === "lg"
                ? dict.a11y.large
                : dict.a11y.default
          }
          title={
            scale === "sm"
              ? dict.a11y.small
              : scale === "lg"
                ? dict.a11y.large
                : dict.a11y.default
          }
          className={cn(
            "flex size-8 items-center justify-center rounded-md border text-xs font-bold",
            prefs.fontScale === scale
              ? "border-primary bg-primary text-primary-foreground shadow-sm"
              : idle,
          )}
        >
          {scale === "sm" ? "A−" : scale === "lg" ? "A+" : "A"}
        </button>
      ))}

      <span
        className={cn(
          "mx-0.5 h-4 w-px shrink-0",
          variant === "navy" ? "bg-white/20" : "bg-border",
        )}
        aria-hidden
      />

      <button
        type="button"
        onClick={toggleContrast}
        aria-pressed={prefs.highContrast}
        aria-label={
          prefs.highContrast ? dict.a11y.contrastOff : dict.a11y.contrastOn
        }
        title={
          prefs.highContrast ? dict.a11y.contrastOff : dict.a11y.contrastOn
        }
        className={cn(
          "flex size-8 items-center justify-center rounded-md border",
          prefs.highContrast ? "border-primary bg-primary text-primary-foreground shadow-sm" : idle,
        )}
      >
        <Contrast className="size-4" aria-hidden />
      </button>
    </div>
  );
}
