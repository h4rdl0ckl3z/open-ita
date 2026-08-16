"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";

/** Custom event name for toggling the sidebar collapse (see AdminSidebar). */
export const SIDEBAR_TOGGLE_EVENT = "open-ita:toggle-sidebar";

/** Custom event name for restoring the sidebar to its defaults (reset). */
export const SIDEBAR_RESET_EVENT = "open-ita:reset-sidebar-prefs";

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}

/**
 * Admin keyboard shortcuts (rendered once in the admin layout):
 * - `[` / `]` — collapse / expand the sidebar (also announces the change via
 *   an aria-live region so screen readers hear it; the sidebar listens for a
 *   custom event, keeping this component decoupled from the sidebar state).
 * - `Ctrl+Shift+L` — switch the admin UI language (th ⇄ en), keeping the
 *   current tool and route.
 *
 * Modifier-gated / single bracket keys only fire when the focus is not in a
 * form field, so typing in the Tiptap editor, inputs and textareas is never
 * disturbed.
 */
export function AdminKeyboardShortcuts({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const liveRef = useRef<HTMLParagraphElement>(null);
  const t = dict.admin.dashboard;

  useEffect(() => {
    function announce(message: string) {
      if (liveRef.current) liveRef.current.textContent = message;
    }

    function switchLanguage() {
      const segments = pathname.split("/");
      if (segments[1] !== lang) return;
      segments[1] = lang === "th" ? "en" : "th";
      router.push(segments.join("/") || `/${lang === "th" ? "en" : "th"}`);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || isTypingTarget(event.target)) return;

      // Ctrl+Shift+L — switch language (only the admin prefix is touched).
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "l") {
        event.preventDefault();
        switchLanguage();
        return;
      }

      // [ / ] — collapse / expand the sidebar (no modifier).
      if (event.key === "[" || event.key === "]") {
        event.preventDefault();
        window.dispatchEvent(new CustomEvent(SIDEBAR_TOGGLE_EVENT));
        announce(
          event.key === "["
            ? t.sidebarCollapsedAnnounce
            : t.sidebarExpandedAnnounce,
        );
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // pathname/lang change the language-swap target only — re-subscribe.
  }, [pathname, lang, router, t]);

  return (
    <p
      ref={liveRef}
      aria-live="polite"
      className="sr-only"
      role="status"
      aria-label={t.shortcutsLabel}
    />
  );
}
