"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Megaphone,
  MessageSquareWarning,
  Pause,
  Play,
  Radar,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { eserviceUrl, navUrl, siteUrl } from "@/lib/nav-url";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

const ROTATE_MS = 6000;

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getServerReducedMotion(): boolean {
  return false;
}

/**
 * Homepage hero (Gov Web 3.0 homepage architecture §2.2 — Hero Section &
 * Main Highlights). Two stacked cards on mobile, side-by-side from `lg`:
 * the WCAG auto-rotating featured-banner carousel on the left, and a
 * "Main Highlights" quick-access panel on the right with a primary CTA and
 * shortcuts to the most-used services / disclosures. Auto-play is disabled
 * for users who prefer reduced motion (WCAG 2.1 SC 2.3.3) and pauses on
 * hover/focus.
 */
export function PromoBanner({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const slides = dict.promo.slides;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getServerReducedMotion,
  );
  const autoPlay = playing && !reduceMotion && !paused;

  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [autoPlay, slides.length]);

  function goTo(next: number) {
    setIndex(((next % slides.length) + slides.length) % slides.length);
  }

  const slide = slides[index];

  const highlightLinks: { icon: LucideIcon; label: string; href: string }[] = [
    {
      icon: Wallet,
      label: dict.highlights.tax,
      href: eserviceUrl(lang, "tax-payment"),
    },
    {
      icon: Radar,
      label: dict.highlights.track,
      href: eserviceUrl(lang, "track-application"),
    },
    {
      icon: BarChart3,
      label: dict.highlights.report,
      href: navUrl("itaReports", lang),
    },
    {
      icon: MessageSquareWarning,
      label: dict.highlights.complaint,
      href: eserviceUrl(lang, "requests-complaints"),
    },
  ];

  return (
    <section
      id="top"
      aria-label={dict.promo.label}
      className="bg-background pt-8 sm:pt-10"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="grid items-stretch gap-5 lg:grid-cols-[1.5fr_1fr]">
          {/* Featured-banner carousel */}
          <div
            aria-roledescription="carousel"
            className="relative overflow-hidden rounded-3xl bg-navy text-white"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            {/* Decorative layer */}
            <div aria-hidden className="pointer-events-none absolute inset-0">
              <div className="absolute -top-24 -right-16 size-72 rounded-full bg-primary/40 blur-3xl" />
              <div className="absolute -bottom-28 -left-16 size-64 rounded-full bg-gold/20 blur-3xl" />
            </div>

            <div className="relative px-6 py-10 sm:px-12 sm:py-12 lg:px-14">
              {/* Slide content — keyed for a subtle re-mount transition */}
              <div
                key={index}
                className="grid items-center gap-6 lg:grid-cols-[1fr_auto]"
              >
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
                    <Megaphone className="size-3.5" aria-hidden />
                    {slide.tag}
                  </p>
                  <h2 className="mt-4 font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                    {slide.title}
                  </h2>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                    {slide.desc}
                  </p>
                  <Link
                    href={siteUrl(slide.href, lang)}
                    className="group mt-5 inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-navy shadow-lg shadow-gold/20 transition-colors hover:bg-gold/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    {slide.cta}
                    <ArrowRight
                      className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </Link>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="relative flex items-center justify-between gap-3 border-t border-white/10 px-6 py-3 sm:px-12">
              <div className="flex items-center gap-1.5">
                {slides.map((item, dotIndex) => (
                  <button
                    key={item.tag}
                    type="button"
                    onClick={() => goTo(dotIndex)}
                    aria-label={`${dict.promo.slide} ${dotIndex + 1} ${dict.promo.of} ${slides.length}`}
                    aria-current={dotIndex === index ? "true" : undefined}
                    className={cn(
                      "h-2.5 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
                      dotIndex === index
                        ? "w-6 bg-gold"
                        : "w-2.5 bg-white/30 hover:bg-white/50",
                    )}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => goTo(index - 1)}
                  aria-label={dict.promo.prev}
                  className="flex size-9 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  <ChevronLeft className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => goTo(index + 1)}
                  aria-label={dict.promo.next}
                  className="flex size-9 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  <ChevronRight className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => setPlaying((value) => !value)}
                  aria-pressed={autoPlay}
                  aria-label={autoPlay ? dict.promo.pause : dict.promo.play}
                  title={autoPlay ? dict.promo.pause : dict.promo.play}
                  className="flex size-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  {autoPlay ? (
                    <Pause className="size-4" aria-hidden />
                  ) : (
                    <Play className="size-4" aria-hidden />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Main Highlights — primary CTA + quick links (§2.2) */}
          <aside className="flex flex-col rounded-3xl border border-border bg-card p-6 shadow-sm lg:p-7">
            <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground dark:text-gold uppercase">
              {dict.highlights.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground">
              {dict.highlights.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {dict.highlights.subtitle}
            </p>

            <ul className="mt-5 space-y-2">
              {highlightLinks.map(({ icon: Icon, label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="group flex items-center gap-3 rounded-xl border border-border/60 bg-muted/30 px-3.5 py-2.5 transition-colors hover:border-primary/30 hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <Icon
                      className="size-4 shrink-0 text-primary transition-transform duration-300 group-hover:scale-110"
                      aria-hidden
                    />
                    <span className="min-w-0 flex-1 text-sm font-medium text-foreground">
                      {label}
                    </span>
                    <ChevronRight
                      className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-primary"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-auto flex flex-col gap-2.5 pt-6 sm:flex-row lg:flex-col">
              <Button
                asChild
                size="lg"
                className="h-11 flex-1 rounded-full bg-gold px-5 text-navy shadow-lg shadow-gold/20 hover:bg-gold/90"
              >
                <Link href={navUrl("eservices", lang)}>
                  {dict.highlights.ctaPrimary}
                  <ArrowRight data-icon="inline-end" aria-hidden />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-11 flex-1 rounded-full"
              >
                <Link href={navUrl("itaPortal", lang)}>
                  {dict.highlights.ctaSecondary}
                  <ArrowRight data-icon="inline-end" aria-hidden />
                </Link>
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
