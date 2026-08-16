import { Quote } from "lucide-react";

import { getCorporateContent } from "@/lib/data-service";
import { getLocalizedText } from "@/lib/i18n-utils";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/**
 * Corporate homepage block — testimonial quote cards (Theme Engine Phase 4,
 * §8.3). Quote / author / role copy comes from `getCorporateContent()`, the
 * section chrome from the dictionaries. Renders nothing when empty.
 */
export async function TestimonialsSection({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const { testimonials } = await getCorporateContent();
  if (testimonials.length === 0) return null;

  return (
    <section
      id="testimonials"
      className="scroll-mt-28 border-y border-border/70 bg-muted/50"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
            {dict.corporate.testimonials.eyebrow}
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {dict.corporate.testimonials.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            {dict.corporate.testimonials.subtitle}
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {testimonials.map((item) => (
            <figure
              key={item.id}
              className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <Quote className="size-6 text-gold" aria-hidden />
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-foreground">
                “{getLocalizedText(item.quote, lang)}”
              </blockquote>
              <figcaption className="mt-5 border-t border-border/70 pt-4">
                <p className="text-sm font-semibold text-foreground">
                  {getLocalizedText(item.author, lang)}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {getLocalizedText(item.role, lang)}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
