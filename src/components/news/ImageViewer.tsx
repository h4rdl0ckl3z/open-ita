"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";

/** Focusable elements that participate in the dialog's Tab trap. */
const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

/**
 * Fullscreen lightbox dialog (WAI-ARIA dialog pattern) for browsing a list of
 * images. Mounts on open and unmounts on close, so every open starts at
 * `initialIndex` with fresh state.
 *
 * Accessibility:
 * - `aria-labelledby` points to a visually hidden heading naming the viewer.
 * - A complete focus trap: Tab/Shift+Tab cycles every focusable control inside
 *   the dialog, and everything outside it is made `inert` while it is open.
 * - Focus moves into the dialog on open and returns to the element that
 *   opened it (still focused at mount) on close.
 *
 * Reused by the news-detail gallery (`MediaGallery`) and the `/gallery`
 * album cards (`AlbumCard`).
 */
export function ImageViewer({
  images,
  alt,
  title,
  initialIndex = 0,
  onClose,
  closeLabel,
  prevLabel,
  nextLabel,
  counterLabel,
}: {
  images: string[];
  /** Accessible description reused for the images, e.g. the article title. */
  alt: string;
  /** Accessible name of the viewer — used by the dialog heading (aria-labelledby). */
  title: string;
  /** Image to show first (clamped to the array bounds). */
  initialIndex?: number;
  onClose: () => void;
  closeLabel: string;
  prevLabel: string;
  nextLabel: string;
  /** Joining word for the counter, e.g. "of" → "Photo 2 of 5". */
  counterLabel: string;
}) {
  const [active, setActive] = useState(() =>
    Math.max(0, Math.min(initialIndex, images.length - 1)),
  );
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  // Keyboard navigation + scroll lock + inert background + focus trap for the
  // whole lifetime of the dialog (mount → unmount). State is only mutated
  // inside the listener callback, never in the effect body.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    // The element that opened the viewer is still focused at mount — hand
    // focus back to it when the dialog unmounts.
    const opener = document.activeElement as HTMLElement | null;

    const getFocusable = () =>
      Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => el.getClientRects().length > 0,
      );

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "Tab") {
        // Keep focus inside the dialog: cycle the focusable controls, and
        // pull focus back in if it somehow landed outside (e.g. after a click
        // on the image or a pointer into the browser chrome).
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
      } else if (event.key === "ArrowRight") {
        setActive((i) => (i + 1) % images.length);
      } else if (event.key === "ArrowLeft") {
        setActive((i) => (i - 1 + images.length) % images.length);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Make every sibling of the app root inert while the dialog is open, so
    // screen readers and Tab navigation can't reach the background content.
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
      opener?.focus();
    };
  }, [images.length, onClose]);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm sm:p-10"
      onClick={onClose}
    >
      {/* Visually hidden heading that names the viewer for assistive tech. */}
      <h2 id={titleId} className="sr-only">
        {title}
      </h2>

      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="absolute top-4 right-4 inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <X className="size-5" aria-hidden />
      </button>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          setActive((i) => (i - 1 + images.length) % images.length);
        }}
        aria-label={prevLabel}
        className="absolute left-3 inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-6"
      >
        <ChevronLeft className="size-6" aria-hidden />
      </button>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <Image
        src={images[active]}
        alt={`${alt} ${active + 1}`}
        width={120}
        height={60}
        onClick={(event) => event.stopPropagation()}
        className="max-h-full max-w-full rounded-xl object-contain shadow-2xl"
      />

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          setActive((i) => (i + 1) % images.length);
        }}
        aria-label={nextLabel}
        className="absolute right-3 inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-6"
      >
        <ChevronRight className="size-6" aria-hidden />
      </button>

      <p className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-white">
        {active + 1} {counterLabel} {images.length}
      </p>
    </div>
  );
}
