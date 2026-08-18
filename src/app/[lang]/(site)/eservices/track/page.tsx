import type { Metadata } from "next";

import { PageHeader } from "@/components/PageHeader";
import { BasicEServiceTracker } from "@/components/eservices/BasicEServiceTracker";
import { getDictionary, getLocale } from "@/i18n/request";
import { navUrl } from "@/lib/nav-url";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "/eservices/track",
    title: dict.eservices.trackTitle,
    description: dict.eservices.trackSubtitle,
  });
}

/**
 * Public tracking lookup — enter the `TRK-…` code from an application
 * acknowledgement to see its status, approval steps and audit trail.
 */
export default async function EServiceTrackPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const [dict, lang, { code }] = await Promise.all([
    getDictionary(),
    getLocale(),
    searchParams,
  ]);

  return (
    <>
      <PageHeader
        crumbs={[
          { label: dict.nav.home, href: navUrl("home", lang) },
          { label: dict.nav.eservices, href: navUrl("eservices", lang) },
          { label: dict.eservices.trackTitle },
        ]}
        eyebrow={dict.eservices.eyebrow}
        title={dict.eservices.trackTitle}
        subtitle={dict.eservices.trackSubtitle}
      />
      <section className="bg-background">
        <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 lg:py-16">
          <BasicEServiceTracker dict={dict} lang={lang} initialCode={code} />
        </div>
      </section>
    </>
  );
}
