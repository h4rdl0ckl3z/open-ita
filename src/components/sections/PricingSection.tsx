import { ArrowRight, Check, Crown } from "lucide-react";

import { SITE_CONFIG } from "@/lib/config";
import { getCorporateContent } from "@/lib/data-service";
import { getLocalizedText } from "@/lib/i18n-utils";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/**
 * Corporate homepage block — 3-tier pricing table (Theme Engine Phase 4,
 * §8.3). Tier copy comes from `getCorporateContent()`; the CTA opens a
 * mailto to the org contact (no backend behind the demo). Renders nothing
 * when the tier list is empty.
 */
export async function PricingSection({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const { pricing } = await getCorporateContent();
  if (pricing.length === 0) return null;

  const t = dict.corporate.pricing;
  const mailtoHref = `mailto:${SITE_CONFIG.contact.email}`;

  return (
    <section id="pricing" className="scroll-mt-28 bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
            {t.eyebrow}
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {t.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            {t.subtitle}
          </p>
        </div>

        <div className="mt-10 grid items-stretch gap-5 md:grid-cols-3">
          {pricing.map((tier) => (
            <div
              key={tier.id}
              className={cn(
                "relative flex flex-col rounded-2xl border bg-card p-6 shadow-sm transition-all duration-300",
                tier.popular
                  ? "border-gold/60 shadow-lg shadow-gold/10 ring-1 ring-gold/40 md:-my-2 md:py-8"
                  : "border-border hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10",
              )}
            >
              {tier.popular && (
                <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-[11px] font-bold whitespace-nowrap text-gold-foreground shadow-sm">
                  <Crown className="size-3" aria-hidden />
                  {t.popular}
                </span>
              )}
              <h3 className="font-heading text-lg font-semibold text-foreground">
                {getLocalizedText(tier.name, lang)}
              </h3>
              <p className="mt-1 font-heading text-3xl font-bold tabular-nums text-foreground">
                {getLocalizedText(tier.price, lang)}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {getLocalizedText(tier.description, lang)}
              </p>
              <ul className="mt-5 flex-1 space-y-2.5 border-t border-border/70 pt-5">
                {tier.features.map((feature) => (
                  <li
                    key={getLocalizedText(feature, lang)}
                    className="flex items-start gap-2 text-sm text-foreground"
                  >
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-gold"
                      aria-hidden
                    />
                    {getLocalizedText(feature, lang)}
                  </li>
                ))}
              </ul>
              <a
                href={mailtoHref}
                className={cn(
                  "mt-6 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  tier.popular
                    ? "bg-gold text-gold-foreground shadow-sm hover:bg-gold/90"
                    : "border border-border bg-card text-foreground shadow-sm hover:border-primary/40 hover:text-primary",
                )}
              >
                {t.cta}
                <ArrowRight className="size-4" aria-hidden />
              </a>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          {t.contactHint}{" "}
          <a
            href={mailtoHref}
            className="font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {SITE_CONFIG.contact.email}
          </a>
        </p>
      </div>
    </section>
  );
}
