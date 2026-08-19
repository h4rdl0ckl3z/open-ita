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
import Image from "next/image";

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
 * Main Highlights). A full-bleed image hero: each promotional slide renders
 * its own themed background illustration (navy/gold civic artwork) under a
 * readable navy gradient, with the slide copy and a frosted-glass
 * "Main Highlights" quick-access panel (shortcuts to the most-used services /
 * disclosures + primary CTAs) overlaid on the right. The carousel auto-rotates
 * with WCAG play/pause controls and respects `prefers-reduced-motion`.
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
      aria-roledescription="carousel"
      className="relative overflow-hidden bg-navy text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* Background layer — crossfading slide artwork + readable overlay */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {slides.map((item, dotIndex) => (
          // eslint-disable-next-line @next/next/no-img-element
          <Image
            key={item.tag}
            src={item.image}
            width={120}
            height={60}
            alt=""
            loading="eager"
            // Only the visible slide needs the highest fetch priority; the
            // hidden siblings are already in the DOM for the crossfade.
            fetchPriority={dotIndex === index ? "high" : "low"}
            className={cn(
              "absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
              dotIndex === index ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-navy/95 via-navy/80 to-navy/40" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-navy via-navy/70 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.08)_1px,transparent_0)] bg-[size:32px_32px]" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
          {/* Slide content — keyed for a subtle re-mount transition */}
          <div key={index} className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs font-semibold text-gold">
              <Megaphone className="size-3.5" aria-hidden />
              {slide.tag}
            </p>
            <h1 className="mt-5 max-w-2xl font-heading text-3xl leading-[1.15] font-bold tracking-tight sm:text-4xl lg:text-5xl">
              {slide.title}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/75">
              {slide.desc}
            </p>
            <Link
              href={siteUrl(slide.href, lang)}
              className="group mt-7 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-semibold text-navy shadow-lg shadow-gold/20 transition-colors hover:bg-gold/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {slide.cta}
              <ArrowRight
                className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </div>

          {/* Main Highlights — frosted glass panel over the artwork (§2.2) */}
          <aside className="rounded-3xl border border-white/15 bg-white/10 p-6 shadow-2xl shadow-black/30 backdrop-blur-md lg:p-7">
            <p className="text-xs font-bold tracking-[0.2em] text-gold uppercase">
              {dict.highlights.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-xl font-bold tracking-tight sm:text-2xl">
              {dict.highlights.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              {dict.highlights.subtitle}
            </p>

            <ul className="mt-5 space-y-2">
              {highlightLinks.map(({ icon: Icon, label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="group flex items-center gap-3 rounded-xl bg-white/10 px-3.5 py-2.5 ring-1 ring-white/15 transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    <Icon
                      className="size-4 shrink-0 text-gold transition-transform duration-300 group-hover:scale-110"
                      aria-hidden
                    />
                    <span className="min-w-0 flex-1 text-sm font-medium text-white">
                      {label}
                    </span>
                    <ChevronRight
                      className="size-4 shrink-0 text-white/60 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-gold"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row lg:flex-col">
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
                className="h-11 flex-1 rounded-full border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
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

      {/* Controls — flush bar under the hero */}
      <div className="relative border-t border-white/10 bg-navy/60 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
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
    </section>
  );
}
