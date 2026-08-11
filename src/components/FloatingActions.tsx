"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp, MessageSquareWarning } from "lucide-react";

import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

const SCROLL_THRESHOLD = 300;

/**
 * Floating action buttons (desktop + mobile):
 * 1. A persistent "report misconduct" shortcut → ITA O39 (whistleblowing
 *    channels) — the one important action users should always reach.
 * 2. A scroll-to-top button that appears after scrolling past the threshold.
 *
 * On mobile the group sits above the fixed bottom nav (`bottom-24`); on `lg+`
 * there is no bottom nav, so it drops to `bottom-6`. Scroll-to-top honours
 * `prefers-reduced-motion`.
 */
export function FloatingActions({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setShowScrollTop(window.scrollY > SCROLL_THRESHOLD);
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function scrollToTop() {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  }

  return (
    // The group clears the mobile bottom nav + home indicator (mirrors the
    // footer's clearance); lg+ has no bottom nav, so it drops to bottom-6.
    <div className="fixed right-4 bottom-[calc(6rem+env(safe-area-inset-bottom,0px))] z-40 flex flex-col items-end gap-3 sm:right-6 lg:bottom-6">
      {/* Report misconduct — ITA O39 whistleblowing channels */}
      <Link
        href={`/${lang}/ita/o39`}
        className="group flex items-center gap-2.5 rounded-full bg-destructive px-4 py-3 text-white shadow-lg shadow-destructive/25 transition-all duration-200 hover:scale-105 hover:bg-destructive/90 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <MessageSquareWarning
          className="size-5 shrink-0 text-amber-300"
          aria-hidden
        />
        {/* Label always visible on mobile (no hover); expands on hover at sm+. */}
        <span className="max-w-44 overflow-hidden text-xs font-bold whitespace-nowrap transition-all duration-300 ease-in-out sm:max-w-0 sm:group-hover:max-w-44">
          {dict.fab.report}
        </span>
      </Link>

      {/* Scroll to top — appears after scrolling past the threshold */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label={dict.fab.scrollTop}
          title={dict.fab.scrollTop}
          className="flex size-11 items-center justify-center rounded-full border border-white/15 bg-navy/85 text-white shadow-md backdrop-blur-md transition-all duration-200 hover:scale-110 hover:bg-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <ArrowUp className="size-5" aria-hidden />
        </button>
      )}
    </div>
  );
}
