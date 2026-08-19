import Link from "next/link";
import { ArrowRight, Play, Quote } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/lib/config";
import { navUrl } from "@/lib/nav-url";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";
import Image from "next/image";

/**
 * Hero preset C — "Executive Split" (THEME_ENGINE.md §8).
 * Left: the organisation slogan / vision. Right: an organization intro media
 * card — a hero artwork in a 16:9 frame with a play overlay linking to the
 * official YouTube channel (no fake embed; swap for a real youtube-nocookie
 * iframe once an org intro video exists — see `NewsMedia` for the pattern).
 */
export function ExecutiveSplitHero({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const hero = dict.heroPresets.executive;

  return (
    <section
      id="top"
      aria-label={hero.label}
      className="relative overflow-hidden bg-navy text-white"
    >
      {/* Background — deep navy with gold/primary glows (same token-driven
          visual language as the other presets). */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy to-navy/70" />
        <div className="absolute -top-32 right-1/4 size-96 rounded-full bg-gold/15 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 size-96 rounded-full bg-primary/30 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Left — slogan + vision */}
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs font-semibold text-gold">
              <Quote className="size-3.5" aria-hidden />
              {hero.eyebrow}
            </p>
            <h1 className="mt-5 font-heading text-3xl leading-[1.15] font-bold tracking-tight sm:text-4xl lg:text-5xl">
              {hero.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/75">
              {hero.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                className="h-11 rounded-full bg-gold px-6 text-navy shadow-lg shadow-gold/20 hover:bg-gold/90"
              >
                <Link href={navUrl("itaPortal", lang)}>
                  {hero.ctaPrimary}
                  <ArrowRight data-icon="inline-end" aria-hidden />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-11 rounded-full border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                <Link href={navUrl("contact", lang)}>
                  {hero.ctaSecondary}
                </Link>
              </Button>
            </div>
          </div>

          {/* Right — intro video / artwork card with play overlay */}
          <div>
            <div className="group relative overflow-hidden rounded-3xl border border-white/15 shadow-2xl shadow-black/30">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <Image
                src="/images/hero-2.svg"
                alt=""
                width={120}
                height={60}
                aria-hidden
                loading="eager"
                className="aspect-video w-full object-cover"
              />
              <a
                href={SITE_CONFIG.social.youtube.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={hero.videoLabel}
                className="absolute inset-0 flex items-center justify-center bg-navy/40 transition-colors hover:bg-navy/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                <span className="flex size-16 items-center justify-center rounded-full bg-gold text-navy shadow-xl shadow-black/30 transition-transform duration-300 group-hover:scale-110">
                  <Play className="size-7 translate-x-0.5" aria-hidden />
                </span>
              </a>
            </div>
            <p className="mt-3 text-center text-xs font-medium tracking-wide text-white/70">
              {hero.videoTitle}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
