import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  getEServiceIcon,
  POPULAR_ESERVICE_SLUGS,
} from "@/lib/eservices";
import { getLocalizedText } from "@/lib/i18n-utils";
import { eserviceUrl, navUrl } from "@/lib/nav-url";
import type { EService, EServiceCategory } from "@/types/open-ita";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/** Bold gradient per e-Service group — drives the icon tile color block. */
const TILE_GRADIENTS: Record<EServiceCategory, string> = {
  citizen: "from-primary to-navy",
  business: "from-amber-400 to-gold",
  tracking: "from-emerald-500 to-teal-600",
};

/**
 * Homepage e-Services quick access right below the hero/stats — keeps the
 * most used e-Services above the fold (e-Service Design Guideline #1: high
 * visibility). Rendered as a bold icon-tile grid (launcher style) with a
 * gradient color block per service group; each tile links to its canonical
 * service page. Which services qualify as popular is defined in
 * `POPULAR_ESERVICE_SLUGS` (src/lib/eservices.tsx).
 */
export function EServicesPreview({
  dict,
  lang,
  services,
}: {
  dict: Dictionary;
  lang: Locale;
  services: EService[];
}) {
  const popular = POPULAR_ESERVICE_SLUGS.map((slug) =>
    services.find((service) => service.slug === slug),
  ).filter((service): service is EService => Boolean(service));

  return (
    <section className="bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.2em] text-gold-foreground dark:text-gold uppercase">
              <Star className="size-3.5" aria-hidden />
              {dict.eservices.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {dict.eservices.top.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {dict.eservices.top.subtitle}
            </p>
          </div>
          <Button asChild variant="outline" className="shrink-0 self-start lg:self-auto">
            <Link href={navUrl("eservices", lang)}>
              {dict.eservices.viewAll}
              <ArrowRight data-icon="inline-end" aria-hidden />
            </Link>
          </Button>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((service) => {
            const Icon = getEServiceIcon(service.icon, service.slug);
            return (
              <Link
                key={service.id}
                href={eserviceUrl(lang, service.slug)}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10"
              >
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-gold to-primary transition-transform duration-300 group-hover:scale-x-100"
                />
                <span
                  aria-hidden
                  className={cn(
                    "inline-flex size-12 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md transition-transform duration-300 group-hover:scale-110",
                    TILE_GRADIENTS[service.category],
                  )}
                >
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="mt-4 font-heading text-base leading-snug font-semibold text-foreground transition-colors group-hover:text-primary">
                  {getLocalizedText(service.title, lang)}
                </h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground line-clamp-2">
                  {getLocalizedText(service.shortDesc, lang)}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                  {dict.eservices.details}
                  <ArrowRight
                    className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
