import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  Clock,
  ExternalLink,
  FileText,
  ListChecks,
  Phone,
  Users,
  Wallet,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/PageHeader";
import { EServiceAccessLink } from "@/components/eservices/EServiceAccessLink";
import { EServiceCard } from "@/components/eservices/EServiceCard";
import { ThaIdButton } from "@/components/eservices/ThaIdButton";
import { getDictionary, getLocale } from "@/i18n/request";
import { SITE_CONFIG } from "@/lib/config";
import { getLocalizedText } from "@/lib/i18n-utils";
import { navUrl } from "@/lib/nav-url";
import { buildMetadata } from "@/lib/seo";
import {
  getEServiceBySlug,
  getEServices,
  getRelatedEServices,
  getSiteNavBreadcrumb,
} from "@/lib/data-service";
import { eserviceCategoryLabel, EServiceIcon } from "@/lib/eservices";
import { getCitizenManual } from "@/lib/eservices";
import { cn } from "@/lib/utils";
import type { EServiceStatus } from "@/types/open-ita";

export async function generateStaticParams() {
  const services = await getEServices();
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const [{ slug }, lang] = await Promise.all([params, getLocale()]);
  const service = await getEServiceBySlug(slug);
  if (!service) return {};
  return buildMetadata({
    lang,
    path: `/eservices/${service.slug}`,
    title: getLocalizedText(service.title, lang),
    description: getLocalizedText(service.shortDesc, lang),
  });
}

const STATUS_STYLES: Record<EServiceStatus, string> = {
  online:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300",
  inperson:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",
  hybrid:
    "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300",
};

export default async function EServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, dict, lang] = await Promise.all([
    params,
    getDictionary(),
    getLocale(),
  ]);
  const service = await getEServiceBySlug(slug);
  if (!service) notFound();
  const related = await getRelatedEServices(service);
  // Menu-hierarchy breadcrumb from sys_navigation (e.g. หน้าแรก › บริการ),
  // with the service title appended as the current crumb.
  const navCrumbs = await getSiteNavBreadcrumb(
    `/${lang}/eservices/${slug}`,
    lang,
    dict,
  );

  const itaCode = /^O\d+$/i.test(service.code ?? "");

  const meta = [
    {
      icon: Users,
      label: dict.eservices.audience,
      value: getLocalizedText(service.audience, lang),
    },
    { icon: Wallet, label: dict.eservices.fees, value: getLocalizedText(service.fees, lang) },
    {
      icon: Clock,
      label: dict.eservices.processing,
      value: getLocalizedText(service.processingTime, lang),
    },
  ];

  // The structured 6-element citizen manual (ITA O28) — derived from the
  // flat fields when `manual_detail` is not set on the row.
  const manual = getCitizenManual(service);
  const manualRows = [
    {
      icon: BadgeCheck,
      label: dict.eservices.mServiceName,
      value: getLocalizedText(manual.serviceName, lang),
    },
    {
      icon: ListChecks,
      label: dict.eservices.mProcessSteps,
      list: manual.processSteps.map((step) => getLocalizedText(step, lang)),
    },
    {
      icon: Clock,
      label: dict.eservices.mDuration,
      value: getLocalizedText(manual.duration, lang),
    },
    {
      icon: Users,
      label: dict.eservices.mChannels,
      list: manual.channels.map((channel) => getLocalizedText(channel, lang)),
    },
    {
      icon: Wallet,
      label: dict.eservices.mFeeInfo,
      value: getLocalizedText(manual.feeInfo, lang),
    },
    {
      icon: FileText,
      label: dict.eservices.mRequiredDocuments,
      list: manual.requiredDocuments.map((doc) => getLocalizedText(doc, lang)),
    },
  ];

  return (
    <>
      <PageHeader
          crumbs={[
            ...navCrumbs,
            { label: getLocalizedText(service.title, lang) },
          ]}
          eyebrow={eserviceCategoryLabel(dict, service.category)}
          title={getLocalizedText(service.title, lang)}
          subtitle={getLocalizedText(service.shortDesc, lang)}
        />

        <section className="bg-background">
          <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
            <Link
              href={navUrl("eservices", lang)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-4" aria-hidden />
              {dict.eservices.back}
            </Link>

            <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_20rem]">
              {/* Main guidance */}
              <div className="min-w-0 space-y-10">
                {/* About — icon tile + service code anchor */}
                <section>
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      aria-hidden
                      className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"
                    >
                      <EServiceIcon
                        icon={service.icon}
                        slug={service.slug}
                        className="size-7"
                      />
                    </span>
                    <div className="flex flex-col items-start gap-1.5">
                      <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-foreground">
                        {dict.eservices.about}
                      </h2>
                      {service.code && (
                        <Badge
                          variant="outline"
                          className={cn(
                            "rounded-md font-mono text-[11px]",
                            itaCode &&
                              "border-gold/50 bg-gold/10 text-gold-foreground dark:text-gold",
                          )}
                        >
                          {itaCode ? `ITA ${service.code}` : service.code}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                    {getLocalizedText(service.description, lang)}
                  </p>
                </section>

                {/* Citizen manual — the structured 6-element ITA O28 block */}
                <section>
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-foreground">
                      <span
                        aria-hidden
                        className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary"
                      >
                        <BookOpen className="size-4" />
                      </span>
                      {dict.eservices.manualTitle}
                    </h2>
                    <Badge
                      variant="outline"
                      className="rounded-full border-gold/50 bg-gold/10 text-gold-foreground dark:text-gold"
                    >
                      {dict.eservices.manualBadge}
                    </Badge>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {manualRows.map((row) => {
                      const RowIcon = row.icon;
                      return (
                        <div
                          key={row.label}
                          className="flex gap-3 rounded-2xl border border-border bg-card p-5"
                        >
                          <RowIcon
                            className="mt-0.5 size-4 shrink-0 text-gold"
                            aria-hidden
                          />
                          <div className="min-w-0">
                            <h3 className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                              {row.label}
                            </h3>
                            {"value" in row && row.value ? (
                              <p className="mt-1 text-sm font-medium break-words text-foreground">
                                {row.value}
                              </p>
                            ) : null}
                            {"list" in row && row.list?.length ? (
                              <ul className="mt-1.5 space-y-1.5">
                                {row.list.map((item) => (
                                  <li
                                    key={item}
                                    className="flex gap-2 text-sm leading-relaxed text-foreground"
                                  >
                                    <span
                                      aria-hidden
                                      className="mt-2 size-1.5 shrink-0 rounded-full bg-gold"
                                    />
                                    {item}
                                  </li>
                                ))}
                              </ul>
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Steps */}
                <section>
                  <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-foreground">
                    <span
                      aria-hidden
                      className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary"
                    >
                      <ListChecks className="size-4" />
                    </span>
                    {dict.eservices.steps}
                  </h2>
                  <ol className="mt-4 space-y-4">
                    {service.steps.map((step, index) => (
                      <li
                        key={getLocalizedText(step.title, lang)}
                        className="flex gap-4 rounded-2xl border border-border bg-card p-5"
                      >
                        <span
                          aria-hidden
                          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-navy font-heading text-sm font-bold text-gold"
                        >
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-foreground">
                            {getLocalizedText(step.title, lang)}
                          </h3>
                          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            {getLocalizedText(step.desc, lang)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>

                {/* Prerequisites + documents */}
                <section className="grid gap-6 sm:grid-cols-2">
                  {service.prerequisites.some(
                    (item) => item.th !== "—" || item.en !== "—",
                  ) && (
                    <div className="rounded-2xl border border-border bg-card p-5">
                      <h2 className="flex items-center gap-2 font-heading text-base font-bold text-foreground">
                        <span
                          aria-hidden
                          className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary"
                        >
                          <BadgeCheck className="size-3.5" />
                        </span>
                        {dict.eservices.prerequisites}
                      </h2>
                      <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                        {service.prerequisites.map((item) => (
                          <li key={item.en} className="flex gap-2">
                            <span
                              aria-hidden
                              className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold"
                            />
                            {getLocalizedText(item, lang)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {service.documents.some(
                    (item) => item.th !== "—" || item.en !== "—",
                  ) && (
                    <div className="rounded-2xl border border-border bg-card p-5">
                      <h2 className="flex items-center gap-2 font-heading text-base font-bold text-foreground">
                        <span
                          aria-hidden
                          className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary"
                        >
                          <FileText className="size-3.5" />
                        </span>
                        {dict.eservices.documents}
                      </h2>
                      <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                        {service.documents.map((item) => (
                          <li key={item.en} className="flex gap-2">
                            <span
                              aria-hidden
                              className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold"
                            />
                            {getLocalizedText(item, lang)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              </div>

              {/* Sidebar */}
              <aside className="lg:sticky lg:top-24 lg:self-start">
                <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                  <Badge
                    variant="outline"
                    className={cn(
                      "rounded-full font-medium",
                      STATUS_STYLES[service.status],
                    )}
                  >
                    {dict.eservices.status[service.status]}
                  </Badge>
                  <dl className="mt-4 space-y-4">
                    {meta.map((row) => {
                      const Icon = row.icon;
                      return (
                        <div key={row.label} className="flex gap-3">
                          <Icon
                            className="mt-0.5 size-4 shrink-0 text-gold"
                            aria-hidden
                          />
                          <div className="min-w-0">
                            <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                              {row.label}
                            </dt>
                            <dd className="mt-0.5 text-sm font-medium break-words text-foreground">
                              {row.value}
                            </dd>
                          </div>
                        </div>
                      );
                    })}
                  </dl>

                  {/* Direct access to the real e-service + the usage manual
                      (the manual link answers the ITA O28 requirement) */}
                  {/* Direct access to the real e-service + the usage manual
                      (the manual link answers the ITA O28 requirement). The
                      EServiceAccessLink pings the usage counter so the admin
                      report keeps e-service stats separate from web stats
                      (ITA §3.4). */}
                  <div className="mt-6 flex flex-col gap-2.5 border-t border-border pt-5">
                    <Button asChild size="lg" className="h-11 w-full rounded-full">
                      <EServiceAccessLink
                        slug={service.slug}
                        kind="service"
                        href={service.serviceUrl}
                      >
                        <ExternalLink data-icon="inline-start" aria-hidden />
                        {dict.eservices.access}
                      </EServiceAccessLink>
                    </Button>
                    {service.manualUrl && (
                      <Button
                        asChild
                        size="lg"
                        variant="outline"
                        className="h-11 w-full rounded-full"
                      >
                        <EServiceAccessLink
                          slug={service.slug}
                          kind="manual"
                          href={service.manualUrl}
                        >
                          <BookOpen data-icon="inline-start" aria-hidden />
                          {dict.eservices.manual}
                        </EServiceAccessLink>
                      </Button>
                    )}
                  </div>

                  <div className="mt-6 border-t border-border pt-5">
                    {service.thaId ? (
                      <ThaIdButton dict={dict} />
                    ) : (
                      <Button asChild size="lg" className="h-11 w-full rounded-full px-6">
                        <a href={`tel:${SITE_CONFIG.contact.phone}`}>
                          <Phone data-icon="inline-start" aria-hidden />
                          {dict.eservices.contact}
                        </a>
                      </Button>
                    )}
                    <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                      {dict.eservices.contactHint}
                    </p>
                  </div>
                </div>
              </aside>
            </div>

            {/* Related services */}
            {related.length > 0 && (
              <section className="mt-16 border-t border-border pt-12">
                <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
                  {dict.eservices.related}
                </h2>
                <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {related.map((item) => (
                    <EServiceCard
                      key={item.id}
                      service={item}
                      dict={dict}
                      lang={lang}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        </section>
    </>
  );
}
