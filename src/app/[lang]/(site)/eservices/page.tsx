import type { Metadata } from "next";
import Link from "next/link";
import { FileText, Search } from "lucide-react";

import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EServiceCard } from "@/components/eservices/EServiceCard";
import { getDictionary, getLocale } from "@/i18n/request";
import { buildMetadata } from "@/lib/seo";
import { getBasicEServices, getEServices } from "@/lib/data-service";
import { getLocalizedText } from "@/lib/i18n-utils";
import { basicEServiceApplyUrl, navUrl } from "@/lib/nav-url";
import { ESERVICE_CATEGORY_ORDER } from "@/lib/eservices";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "/eservices",
    title: dict.eservices.title,
    description: dict.eservices.subtitle,
  });
}

export default async function EServicesPage() {
  const [dict, lang, services, basicServices] = await Promise.all([
    getDictionary(),
    getLocale(),
    getEServices(),
    getBasicEServices(),
  ]);

  return (
    <>
      <PageHeader
        crumbs={[
          { label: dict.nav.home, href: navUrl("home", lang) },
          { label: dict.nav.eservices },
        ]}
        eyebrow={dict.eservices.eyebrow}
        title={dict.eservices.title}
        subtitle={dict.eservices.subtitle}
      />

      {/* Apply-on-site services (แนวทางที่ 1) + tracking lookup */}
      <section className="bg-background">
        <div className="mx-auto w-full max-w-6xl space-y-16 px-4 py-14 sm:px-6 lg:py-16">
          {basicServices.length > 0 && (
            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6 sm:p-8">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase">
                    {dict.eservices.applyEyebrow}
                  </p>
                  <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    {dict.eservices.applyTitle}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {dict.eservices.applySubtitle}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline" className="shrink-0 rounded-full">
                    <Link href={navUrl("eservicesTrack", lang)}>
                      <Search data-icon="inline-start" aria-hidden />
                      {dict.eservices.trackCta}
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="shrink-0 rounded-full">
                    <Link href={navUrl("eservicesMy", lang)}>
                      <Search data-icon="inline-start" aria-hidden />
                      {dict.eservices.myCta}
                    </Link>
                  </Button>
                </div>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {basicServices.map((service) => (
                  <Link
                    key={service.serviceCode}
                    href={basicEServiceApplyUrl(lang, service.serviceCode)}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden
                        className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
                      >
                        <FileText className="size-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-foreground group-hover:text-primary">
                          {getLocalizedText(service.title, lang)}
                        </span>
                        <Badge
                          variant="outline"
                          className="mt-1 rounded-full font-mono text-[10px]"
                        >
                          {service.serviceCode}
                        </Badge>
                      </span>
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-primary">
                      {dict.eservices.applyCta}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {ESERVICE_CATEGORY_ORDER.map((category) => {
            const group = services.filter(
              (service) => service.category === category,
            );
            return (
              <div key={category} id={category} className="scroll-mt-28">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                  <div className="max-w-2xl">
                    <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                      {dict.eservices[category].title}
                    </h2>
                    <div className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {dict.eservices[category].desc}
                    </div>
                  </div>
                  <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
                    {group.length} {dict.eservices.count}
                  </div>
                </div>
                <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {group.map((service) => (
                    <EServiceCard
                      key={service.id}
                      service={service}
                      dict={dict}
                      lang={lang}
                    />
                  ))}
                </div>
              </div>
            );            })}
        </div>
      </section>
    </>
  );
}
