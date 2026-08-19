"use client";

import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, Megaphone, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { siteUrl } from "@/lib/nav-url";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";
import Image from "next/image";

/** Persistent dismissal — set once the visitor closes the popup for good. */
const ANNOUNCE_DISMISS_KEY = "openita-announce-dismissed";
/** Session-scoped flag — set as soon as the popup has been shown once. */
const ANNOUNCE_SHOWN_KEY = "openita-announce-shown";

/** Focusable elements that participate in the dialog's Tab trap. */
const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

// --- module-level store (client only) ---------------------------------------
// Flags are cached in module state (like `InstallPrompt`) so `getSnapshot`
// returns a stable value between renders — storage is only read once, at
// initialization, and written on show/dismiss. `sessionShown` lives in
// sessionStorage so a page reload mid-session still counts as "shown".
let dismissed = false;
let sessionShown = false;
let initialized = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

function getSnapshot(): boolean {
  if (!initialized) {
    initialized = true;
    try {
      dismissed = localStorage.getItem(ANNOUNCE_DISMISS_KEY) !== null;
      sessionShown = sessionStorage.getItem(ANNOUNCE_SHOWN_KEY) !== null;
    } catch {
      dismissed = false;
      sessionShown = false;
    }
  }
  return !dismissed && !sessionShown;
}

function getServerSnapshot(): boolean {
  return false;
}

/** Close the popup for good — persists the choice across sessions. */
function dismiss() {
  dismissed = true;
  sessionShown = true;
  try {
    localStorage.setItem(ANNOUNCE_DISMISS_KEY, "1");
    sessionStorage.setItem(ANNOUNCE_SHOWN_KEY, "1");
  } catch {
    // Persistence is best-effort; the module state still hides it now.
  }
  emit();
}

/**
 * Homepage announcement popup (Gov Web 3.0 — important-notice modal).
 * Reuses the homepage's own featured announcement — the first slide of the
 * hero promo carousel (`dict.promo.slides[0]`) — so editing the hero in the
 * dictionaries automatically updates the popup (single source of truth).
 *
 * Shows at most once per browser session; closing it dismisses it
 * permanently (stored under `openita-announce-dismissed`, mirroring the
 * consent/install-prompt patterns). The server renders nothing — the dialog
 * mounts after hydration via `useSyncExternalStore` with a hidden server
 * snapshot, so there is no pre-paint flash or hydration mismatch.
 *
 * Accessibility: WAI-ARIA dialog with `aria-modal`, a complete Tab focus
 * trap (all background content is made `inert`), Esc to close, focus moved
 * into the dialog on open, and click-outside-to-close.
 */
export function AnnouncementPopup({
  dict,
  lang,
  slide,
}: {
  dict: Dictionary;
  lang: Locale;
  slide: Dictionary["promo"]["slides"][number];
}) {
  const visible = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  // Dialog lifecycle while visible: scroll lock, inert background, focus
  // trap and keyboard handling. Only storage is written inside the effect
  // (never React state — the visible flag is driven by the store).
  // NOTE: the effect claims the session flag (module `sessionShown`) without
  // emitting, so the store snapshot stays "true" for this render; a later
  // re-render of THIS component would re-read the snapshot and hide the
  // dialog. That cannot happen today — the homepage above this component is
  // a static server tree with no client state — but do not add client state
  // above it (or the store must be split into show/claim bits).
  useEffect(() => {
    if (!visible) return;
    // Once per session: mark the flag so navigation away and back (or a
    // reload) doesn't re-open the popup. No emit — the store already served
    // the "visible" snapshot for this render.
    sessionShown = true;
    try {
      sessionStorage.setItem(ANNOUNCE_SHOWN_KEY, "1");
    } catch {
      // Best-effort; the module state still limits it to once per session.
    }

    const dialog = dialogRef.current;
    if (!dialog) return;

    const getFocusable = () =>
      Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => el.getClientRects().length > 0,
      );

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dismiss();
      } else if (event.key === "Tab") {
        // Keep focus inside the dialog: cycle the focusable controls.
        event.preventDefault();
        const focusable = getFocusable();
        if (focusable.length === 0) return;
        const index = focusable.indexOf(document.activeElement as HTMLElement);
        const next = event.shiftKey
          ? index <= 0
            ? focusable.length - 1
            : index - 1
          : index >= focusable.length - 1 || index === -1
            ? 0
            : index + 1;
        focusable[next].focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Make every sibling of the dialog inert so screen readers and Tab
    // navigation can't reach the background content.
    const inertSiblings: Array<[HTMLElement, boolean]> = [];
    for (const el of Array.from(document.body.children) as HTMLElement[]) {
      if (el.contains(dialog)) continue;
      inertSiblings.push([el, el.inert]);
      el.inert = true;
    }

    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      for (const [el, wasInert] of inertSiblings) el.inert = wasInert;
      window.removeEventListener("keydown", onKey);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-navy/70 p-4 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={dismiss}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card shadow-2xl shadow-black/40 animate-in fade-in zoom-in-95 duration-300"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Artwork header — same hero illustration as the homepage carousel */}
        <div className="relative">
          <Image
            src={slide.image}
            alt=""
            width={120}
            height={60}
            aria-hidden
            loading="eager"
            className="h-32 w-full object-cover sm:h-36"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/40 to-navy/10"
          />
          <span className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-navy/70 px-3 py-1 text-xs font-semibold text-gold backdrop-blur-sm">
            <Megaphone className="size-3.5" aria-hidden />
            {slide.tag}
          </span>
        </div>

        <button
          ref={closeRef}
          type="button"
          onClick={dismiss}
          aria-label={dict.announcement.close}
          className="absolute top-3 right-3 inline-flex size-10 items-center justify-center rounded-full bg-navy/60 text-white backdrop-blur-sm transition-colors hover:bg-navy/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <X className="size-5" aria-hidden />
        </button>

        <div className="px-6 py-6 sm:px-8 sm:py-7">
          <h2
            id={titleId}
            className="font-heading text-xl leading-snug font-bold tracking-tight text-foreground sm:text-2xl"
          >
            {slide.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {slide.desc}
          </p>
          <div className="mt-6">
            <Button asChild size="lg" className="h-11 w-full rounded-full">
              <Link href={siteUrl(slide.href, lang)}>
                {slide.cta}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
