import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Inbox, Plus, Radio, Wrench } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EServiceIcon } from "@/lib/eservices";
import { getDictionary, getLocale } from "@/i18n/request";
import { getLocalizedText } from "@/lib/i18n-utils";
import { buildMetadata } from "@/lib/seo";
import { eserviceCategoryLabel, ESERVICE_CATEGORY_ORDER } from "@/lib/eservices";
import { getEServicesForAdmin } from "@/lib/data-service";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin/eservices",
    title: dict.admin.eserviceEditor.title,
    description: dict.admin.eserviceEditor.subtitle,
  });
}

/**
 * Admin listing for e-services (`refactorCode/e-services.md` §2). Lists
 * every `e_services` row — including inactive ones, since admins must see
 * what is hidden — with its icon, category, status and active flag; each row
 * links to the per-slug editor and a "new service" entry opens create mode.
 * Guarded by the admin layout (src/app/[lang]/(admin)/admin/layout.tsx).
 */
export default async function EServicesAdminPage() {
  const [dict, lang, services] = await Promise.all([
    getDictionary(),
    getLocale(),
    getEServicesForAdmin(),
  ]);
  const t = dict.admin.eserviceEditor;

  const activeCount = services.filter((service) => service.isActive).length;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {t.title}
      </p>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {t.title}
        </h1>
        <p className="shrink-0 text-sm text-muted-foreground">
          {activeCount}/{services.length} {t.active}
        </p>
      </div>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {t.subtitle}
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-xl font-bold text-foreground">
          {t.listTitle}
        </h2>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href={`/${lang}/admin/eservices/submissions`}>
              <Inbox data-icon="inline-start" aria-hidden />
              {t.submissionsLink}
            </Link>
          </Button>
          <Button asChild>
            <Link href={`/${lang}/admin/eservices/new`}>
              <Plus data-icon="inline-start" aria-hidden />
              {t.newService}
            </Link>
          </Button>
        </div>
      </div>

      {services.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <p className="text-sm text-muted-foreground">{t.listEmpty}</p>
        </div>
      ) : (
        <div className="mt-4 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          {services.map((service) => {
            const categoryIndex = ESERVICE_CATEGORY_ORDER.indexOf(
              service.category,
            );
            return (
              <Link
                key={service.id}
                href={`/${lang}/admin/eservices/${service.slug}`}
                className="group flex items-center gap-4 p-5 transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
              >
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                    service.isActive
                      ? "bg-primary/10 text-primary"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  <EServiceIcon
                    icon={service.icon}
                    slug={service.slug}
                    className="size-5"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span
                      className={`truncate font-medium ${
                        service.isActive
                          ? "text-foreground group-hover:text-primary"
                          : "text-muted-foreground line-through"
                      }`}
                    >
                      {getLocalizedText(service.title, lang)}
                    </span>
                    {!service.isActive && (
                      <Badge variant="secondary" className="shrink-0">
                        {t.inactive}
                      </Badge>
                    )}
                  </span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="font-mono">/{service.slug}</span>
                    <span>
                      {eserviceCategoryLabel(dict, service.category)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Radio className="size-3" aria-hidden />
                      {t.statuses[service.status]}
                    </span>
                    {service.code && (
                      <span className="inline-flex items-center gap-1">
                        <Wrench className="size-3" aria-hidden />
                        {service.code}
                      </span>
                    )}
                  </span>
                </span>
                <span className="hidden shrink-0 font-mono text-xs text-muted-foreground sm:block">
                  #{categoryIndex + 1}
                </span>
                <ArrowRight
                  className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:text-primary"
                  aria-hidden
                />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
