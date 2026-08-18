"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp, MessageCircle, MessageSquareWarning } from "lucide-react";

import { eserviceUrl } from "@/lib/nav-url";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

const SCROLL_THRESHOLD = 300;

/**
 * Floating action buttons (desktop + mobile):
 * 1. A persistent circular "report" FAB → the General Requests & Complaints
 *    e-Service (`/eservices/requests-complaints`) — the one important action
 *    users should always reach. The icon sits dead-centre in the button; the
 *    label shows as a pill beside it (always on mobile, on hover at `sm+`).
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

  function openChat() {
    window.dispatchEvent(new CustomEvent("open-ita:open-chat"));
  }

  return (
    // The group clears the mobile bottom nav + home indicator (mirrors the
    // footer's clearance); lg+ has no bottom nav, so it drops to bottom-6.
    <div className="fixed right-4 bottom-[calc(6rem+env(safe-area-inset-bottom,0px))] z-40 flex flex-col items-end gap-3 sm:right-6 lg:bottom-6">
      {/* Q&A Chat — opens the ChatWidget */}
      <div className="group flex items-center">
        <span className="pointer-events-none mr-2 rounded-full bg-navy/90 px-3 py-2 text-xs font-bold whitespace-nowrap text-white shadow-md backdrop-blur-md transition-all duration-300 ease-in-out sm:mr-0 sm:max-w-0 sm:overflow-hidden sm:px-0 sm:opacity-0 sm:group-hover:mr-2 sm:group-hover:max-w-44 sm:group-hover:px-3 sm:group-hover:opacity-100 hidden md:block">
          {dict.fab.chat}
        </span>
        <button
          type="button"
          onClick={openChat}
          aria-label={dict.fab.chat}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 hover:scale-105 hover:bg-primary/90 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <MessageCircle className="size-5 shrink-0" aria-hidden />
        </button>
      </div>

      {/* Report a request / complaint — circular e-Service FAB */}
      <div className="group flex items-center">
        {/* Label pill: always visible on mobile (no hover); expands on hover
            at sm+. pointer-events-none so it never blocks the button. */}
        <span className="pointer-events-none mr-2 rounded-full bg-navy/90 px-3 py-2 text-xs font-bold whitespace-nowrap text-white shadow-md backdrop-blur-md transition-all duration-300 ease-in-out sm:mr-0 sm:max-w-0 sm:overflow-hidden sm:px-0 sm:opacity-0 sm:group-hover:mr-2 sm:group-hover:max-w-44 sm:group-hover:px-3 sm:group-hover:opacity-100 hidden md:block">
          {dict.fab.report}
        </span>
        <Link
          href={eserviceUrl(lang, "requests-complaints")}
          aria-label={dict.fab.report}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-destructive text-white shadow-lg shadow-destructive/25 transition-all duration-200 hover:scale-105 hover:bg-destructive/90 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <MessageSquareWarning
            className="size-5 shrink-0 text-amber-300"
            aria-hidden
          />
        </Link>
      </div>

      {/* Scroll to top — appears after scrolling past the threshold */}
      {showScrollTop && (
        <div className="group flex items-center">
          {/* Label pill: always visible on mobile (no hover); expands on hover
              at sm+. pointer-events-none so it never blocks the button. */}
          <span className="pointer-events-none mr-2 rounded-full bg-navy/90 px-3 py-2 text-xs font-bold whitespace-nowrap text-white shadow-md backdrop-blur-md transition-all duration-300 ease-in-out sm:mr-0 sm:max-w-0 sm:overflow-hidden sm:px-0 sm:opacity-0 sm:group-hover:mr-2 sm:group-hover:max-w-44 sm:group-hover:px-3 sm:group-hover:opacity-100 hidden md:block">
            {dict.fab.scrollTop}
          </span>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label={dict.fab.scrollTop}
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-navy/85 text-white shadow-md backdrop-blur-md transition-all duration-200 hover:scale-110 hover:bg-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <ArrowUp className="size-5" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
