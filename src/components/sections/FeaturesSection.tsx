import {
  Accessibility,
  Database,
  Headphones,
  MonitorSmartphone,
  Scale,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

import { getCorporateContent } from "@/lib/data-service";
import { getLocalizedText } from "@/lib/i18n-utils";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/**
 * Corporate homepage block — feature grid (Theme Engine Phase 4, §8.3).
 * The icon per feature is keyed by content `id` (unknown ids fall back to
 * Sparkles, mirroring the `getEServiceIcon` pattern); item copy comes from
 * `getCorporateContent()`, the section chrome from the dictionaries.
 * Renders nothing when the content list is empty.
 */
const FEATURE_ICONS: Record<string, LucideIcon> = {
  "feat-transparency": Scale,
  "feat-digital": MonitorSmartphone,
  "feat-open-data": Database,
  "feat-accessibility": Accessibility,
  "feat-security": ShieldCheck,
  "feat-support": Headphones,
};

export async function FeaturesSection({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const { features } = await getCorporateContent();
  if (features.length === 0) return null;

  return (
    <section id="features" className="scroll-mt-28 bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
            {dict.corporate.features.eyebrow}
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {dict.corporate.features.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            {dict.corporate.features.subtitle}
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = FEATURE_ICONS[feature.id] ?? Sparkles;
            return (
              <div
                key={feature.id}
                className="group rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10"
              >
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-heading text-lg font-semibold text-foreground">
                  {getLocalizedText(feature.title, lang)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {getLocalizedText(feature.desc, lang)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
