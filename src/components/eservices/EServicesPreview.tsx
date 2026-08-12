import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EServiceCard } from "@/components/eservices/EServiceCard";
import { POPULAR_ESERVICE_SLUGS } from "@/lib/eservices";
import { navUrl } from "@/lib/nav-url";
import type { EService } from "@/types/open-ita";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/**
 * Homepage e-Services quick access right below the hero — keeps the most
 * used e-Services above the fold (e-Service Design Guideline #1: high
 * visibility). Renders the "Popular services" grid from the shared
 * `EServiceCard` so every service card stays identical to the /eservices
 * hub. Which services qualify as popular is defined in
 * `POPULAR_ESERVICE_SLUGS` (src/lib/eservices.ts).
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
    <section className="border-b border-border/70 bg-gradient-to-b from-background to-muted/40">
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

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((service) => (
            <EServiceCard
              key={service.id}
              service={service}
              dict={dict}
              lang={lang}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
