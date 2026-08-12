import Link from "next/link";
import { ArrowRight, Briefcase, Radar, Users, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ESERVICE_CATEGORY_ORDER } from "@/lib/eservices";
import { navUrl } from "@/lib/nav-url";
import type { EServiceCategory } from "@/types/open-ita";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

const CATEGORY_ICONS: Record<EServiceCategory, LucideIcon> = {
  citizen: Users,
  business: Briefcase,
  tracking: Radar,
};

/**
 * e-Services quick access right below the hero — keeps the top e-Services
 * above the fold (e-Service Design Guideline #1: high visibility).
 */
export function EServicesPreview({
  dict,
  lang,
  counts,
}: {
  dict: Dictionary;
  lang: Locale;
  counts: Record<EServiceCategory, number>;
}) {
  return (
    <section className="border-b border-border/70 bg-gradient-to-b from-background to-muted/40">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground dark:text-gold uppercase">
              {dict.eservices.preview.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {dict.eservices.preview.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {dict.eservices.preview.subtitle}
            </p>
          </div>
          <Button asChild variant="outline" className="shrink-0 self-start lg:self-auto">
            <Link href={navUrl("eservices", lang)}>
              {dict.eservices.viewAll}
              <ArrowRight data-icon="inline-end" aria-hidden />
            </Link>
          </Button>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-3">
          {ESERVICE_CATEGORY_ORDER.map((category) => {
            const Icon = CATEGORY_ICONS[category];
            return (
              <Link
                key={category}
                href={`${navUrl("eservices", lang)}#${category}`}
                className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10"
              >
                <span className="mb-5 inline-flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  {dict.eservices[category].title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {dict.eservices[category].desc}
                </p>
                <span className="mt-5 flex items-center justify-between border-t border-border/70 pt-4 text-sm">
                  <span className="text-xs font-medium text-muted-foreground">
                    {counts[category]} {dict.eservices.count}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-primary transition-transform duration-300 group-hover:translate-x-1">
                    {dict.eservices.details}
                    <ArrowRight className="size-4" aria-hidden />
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
