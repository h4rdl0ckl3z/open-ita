import type { Metadata } from "next";

import { PageHeader } from "@/components/PageHeader";
import { EServiceCard } from "@/components/eservices/EServiceCard";
import { getDictionary, getLocale } from "@/i18n/request";
import { buildMetadata } from "@/lib/seo";
import { getEServices } from "@/lib/data-service";
import { navUrl } from "@/lib/nav-url";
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
  const [dict, lang, services] = await Promise.all([
    getDictionary(),
    getLocale(),
    getEServices(),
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

      <section className="bg-background">
        <div className="mx-auto w-full max-w-6xl space-y-16 px-4 py-14 sm:px-6 lg:py-16">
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
