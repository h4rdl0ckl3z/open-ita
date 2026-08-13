/**
 * OpenITA — Hero registry (Theme Engine, Phase 2).
 *
 * Maps `ThemeConfig.layout.heroStyle` to the first-fold hero component
 * (THEME_ENGINE.md §8). The homepage calls `renderHero` instead of mounting
 * `PromoBanner` directly; an unknown/absent style falls back to the classic
 * gov-slider carousel, keeping the engine forward-compatible.
 */

import type { ComponentType } from "react";

import { PromoBanner } from "@/components/PromoBanner";
import { ExecutiveSplitHero } from "@/components/heroes/ExecutiveSplitHero";
import { SearchCentricHero } from "@/components/heroes/SearchCentricHero";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";
import type { HeroStyle } from "@/types/open-ita";

export interface HeroRenderProps {
  dict: Dictionary;
  lang: Locale;
}

const HERO_COMPONENTS: Record<HeroStyle, ComponentType<HeroRenderProps>> = {
  "gov-slider": PromoBanner,
  "search-centric": SearchCentricHero,
  "executive-split": ExecutiveSplitHero,
};

/**
 * Renders the hero for the configured `heroStyle`. Unknown or missing styles
 * (e.g. production before a theme exists, or a future preset) render the
 * classic gov-slider `PromoBanner` so the homepage never falls back to an
 * unstyled first fold.
 */
export function renderHero(
  heroStyle: HeroStyle | undefined,
  props: HeroRenderProps,
) {
  const Hero = heroStyle ? HERO_COMPONENTS[heroStyle] : PromoBanner;
  return <Hero {...props} />;
}
