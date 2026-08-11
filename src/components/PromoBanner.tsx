"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Megaphone,
  Pause,
  Play,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { siteUrl } from "@/lib/nav-url";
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
 * Homepage promotional banner (Gov Web 3.0 homepage architecture). Auto-rotates
 * with WCAG-compliant Play/Pause controls; auto-play is disabled entirely for
 * users who prefer reduced motion (WCAG 2.1 SC 2.3.3). Pauses on hover/focus.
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

  return (
    <section
      id="top"
      aria-roledescription="carousel"
      aria-label={dict.promo.label}
      className="bg-background pt-8 sm:pt-10"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div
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

          <div className="relative px-6 py-10 sm:px-12 sm:py-12 lg:px-16">
            {/* Slide content — keyed for a subtle re-mount transition */}
            <div key={index} className="grid items-center gap-6 lg:grid-cols-[1fr_auto]">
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
      </div>
    </section>
  );
}
