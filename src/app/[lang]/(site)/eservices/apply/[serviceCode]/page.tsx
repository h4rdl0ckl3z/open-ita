import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  FileText,
  ListChecks,
  Users,
  Wallet,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/PageHeader";
import { BasicEServiceForm } from "@/components/eservices/BasicEServiceForm";
import { getDictionary, getLocale } from "@/i18n/request";
import { getBasicEServiceByCode } from "@/lib/data-service";
import { getLocalizedText } from "@/lib/i18n-utils";
import { navUrl, siteUrl } from "@/lib/nav-url";
import {
  GOOGLE_IDENTITY_COOKIE,
  LINE_IDENTITY_COOKIE,
  oauthProvidersEnabled,
  readIdentityCookie,
} from "@/lib/oauth";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ serviceCode: string }>;
}): Promise<Metadata> {
  const [{ serviceCode }, lang] = await Promise.all([params, getLocale()]);
  const service = await getBasicEServiceByCode(serviceCode);
  if (!service) return {};
  return buildMetadata({
    lang,
    path: `/eservices/apply/${service.serviceCode}`,
    title: getLocalizedText(service.title, lang),
    description: getLocalizedText(service.category, lang),
  });
}

/**
 * Public application page for an on-site basic e-service (แนวทางที่ 1 —
 * docs/eservices/build_in.md). Shows the 6-element citizen manual (ITA O28)
 * next to the dynamic form from `formSchema`; submitting goes through
 * `submitBasicEService` which returns a tracking code.
 */
export default async function BasicEServiceApplyPage({
  params,
  searchParams,
}: {
  params: Promise<{ serviceCode: string }>;
  searchParams: Promise<{ oauth_error?: string }>;
}) {
  const [{ serviceCode }, dict, lang, { oauth_error: oauthError }] = await Promise.all([
    params,
    getDictionary(),
    getLocale(),
    searchParams,
  ]);
  const service = await getBasicEServiceByCode(serviceCode);
  if (!service) notFound();

  // Verified OAuth identities from the /api/auth/{line,google} callbacks
  // (signed httpOnly cookies — tampered values are rejected server-side).
  const cookieStore = await cookies();
  const lineIdentity = readIdentityCookie(
    LINE_IDENTITY_COOKIE,
    cookieStore.get(LINE_IDENTITY_COOKIE)?.value,
  );
  const googleIdentity = readIdentityCookie(
    GOOGLE_IDENTITY_COOKIE,
    cookieStore.get(GOOGLE_IDENTITY_COOKIE)?.value,
  );

  const manual = service.manualDetail;
  const manualRows = [
    { icon: ListChecks, label: dict.eservices.mProcessSteps, list: manual.processSteps },
    { icon: Clock, label: dict.eservices.mDuration, value: manual.duration },
    { icon: Users, label: dict.eservices.mChannels, list: manual.channels },
    { icon: Wallet, label: dict.eservices.mFeeInfo, value: manual.feeInfo },
    { icon: FileText, label: dict.eservices.mRequiredDocuments, list: manual.requiredDocuments },
  ];

  return (
    <>
      <PageHeader
        crumbs={[
          { label: dict.nav.home, href: navUrl("home", lang) },
          { label: dict.nav.eservices, href: navUrl("eservices", lang) },
          { label: getLocalizedText(service.title, lang) },
        ]}
        eyebrow={getLocalizedText(service.category, lang)}
        title={getLocalizedText(service.title, lang)}
        subtitle={dict.eservices.applySubtitle}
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

          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_22rem]">
            {/* Application form */}
            <div className="min-w-0 space-y-8">
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                <BasicEServiceForm
                  service={service}
                  dict={dict}
                  lang={lang}
                  lineIdentity={
                    lineIdentity && lineIdentity.provider === "line"
                      ? lineIdentity
                      : null
                  }
                  googleIdentity={
                    googleIdentity && googleIdentity.provider === "google"
                      ? googleIdentity
                      : null
                  }
                  oauthError={oauthError === "line" || oauthError === "google" ? oauthError : null}
                  oauthEnabled={oauthProvidersEnabled()}
                />
              </section>
            </div>

            {/* Citizen manual (ITA O28) sidebar */}
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 font-heading text-base font-bold text-foreground">
                    <BookOpen className="size-4 text-primary" aria-hidden />
                    {dict.eservices.manualTitle}
                  </h2>
                  <Badge
                    variant="outline"
                    className="rounded-full border-gold/50 bg-gold/10 text-gold-foreground dark:text-gold"
                  >
                    {dict.eservices.manualBadge}
                  </Badge>
                </div>
                <div className="mt-4 space-y-4">
                  <div className="flex gap-3">
                    <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      {dict.eservices.mServiceName}
                    </span>
                    <p className="text-sm font-medium text-foreground">
                      {getLocalizedText(manual.serviceName, lang)}
                    </p>
                  </div>
                  {manualRows.map((row) => {
                    const RowIcon = row.icon;
                    return (
                      <div key={row.label} className="flex gap-3">
                        <RowIcon
                          className="mt-0.5 size-4 shrink-0 text-gold"
                          aria-hidden
                        />
                        <div className="min-w-0">
                          <h3 className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                            {row.label}
                          </h3>
                          {"value" in row && row.value ? (
                            <p className="mt-0.5 text-sm font-medium break-words text-foreground">
                              {getLocalizedText(row.value, lang)}
                            </p>
                          ) : null}
                          {"list" in row && row.list?.length ? (
                            <ul className="mt-1 space-y-1">
                              {row.list.map((item) => (
                                <li
                                  key={getLocalizedText(item, lang)}
                                  className="flex gap-1.5 text-sm leading-relaxed text-foreground"
                                >
                                  <span
                                    aria-hidden
                                    className="mt-2 size-1.5 shrink-0 rounded-full bg-gold"
                                  />
                                  {getLocalizedText(item, lang)}
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-5 border-t border-border pt-4">
                  <Link
                    href={siteUrl("/eservices/track", lang)}
                    className="text-xs font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {dict.eservices.trackCta}
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
