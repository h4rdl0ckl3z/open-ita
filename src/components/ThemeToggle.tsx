"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { THEME_STORAGE_KEY } from "@/lib/theme";
import type { Dictionary } from "@/i18n/request";

const THEME_EVENT = "openita-theme-change";

/** Applied theme is stored in `<html>`'s `.dark` class; the store mirrors it. */
function subscribe(onChange: () => void) {
  window.addEventListener(THEME_EVENT, onChange);
  // Cross-tab sync: the `storage` event fires in *other* tabs when this tab
  // (or another) persists a theme change. Apply it and notify the store.
  function onStorage(event: StorageEvent) {
    if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;
    const dark = event.newValue
      ? event.newValue === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", dark);
    window.dispatchEvent(new CustomEvent(THEME_EVENT));
  }
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  return document.documentElement.classList.contains("dark");
}

/** SSR always renders the light default; useSyncExternalStore re-syncs before paint. */
function getServerSnapshot() {
  return false;
}

/**
 * Re-apply the persisted/system theme from the same source as the pre-paint
 * init script (see `src/lib/theme.ts`). No-op in production; restores the
 * `.dark` class after React's dev StrictMode remount clears `<html>` attributes.
 */
function applyTheme() {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    // localStorage unavailable (private mode etc.) — fall through to system preference.
  }
  const dark = stored
    ? stored === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", dark);
  window.dispatchEvent(new CustomEvent(THEME_EVENT));
}

export function ThemeToggle({
  dict,
  variant = "default",
}: {
  dict: Dictionary;
  variant?: "default" | "navy";
}) {
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    applyTheme();
  }, []);

  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // Persistence is best-effort; the class still applies for this session.
    }
    window.dispatchEvent(new CustomEvent(THEME_EVENT));
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? dict.theme.dark : dict.theme.light}
      title={dark ? dict.theme.dark : dict.theme.light}
      className={
        variant === "navy"
          ? "size-10 shrink-0 border-white/20 bg-white/10 text-white/80 hover:bg-white/20 hover:text-white dark:border-white/20 dark:bg-white/10 dark:hover:bg-white/20"
          : "size-10 shrink-0"
      }
    >
      <Sun className="hidden size-4 dark:block" aria-hidden />
      <Moon className="size-4 dark:hidden" aria-hidden />
    </Button>
  );
}
