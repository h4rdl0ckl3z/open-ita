import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/PageHeader";
import { getDictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import { buildMetadata } from "@/lib/seo";
import { navUrl } from "@/lib/nav-url";
import { getEServiceSystem, localize } from "@/lib/eservice-systems";

import { TaxServicePage } from "@/components/eservices/TaxServicePage";
import { PermitServicePage } from "@/components/eservices/PermitServicePage";
import { LicenseServicePage } from "@/components/eservices/LicenseServicePage";
import { CertificateServicePage } from "@/components/eservices/CertificateServicePage";

type Props = {
  params: Promise<{ lang: Locale; service: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, service } = await params;
  const system = getEServiceSystem(service);
  if (!system) notFound();
  return buildMetadata({
    lang,
    path: `/eservices/systems/${system.slug}`,
    title: localize(system.name, lang),
    description: localize(system.description, lang),
  });
}

export default async function EServiceSystemDetailPage({ params }: Props) {
  const { lang, service } = await params;
  const system = getEServiceSystem(service);
  if (!system) notFound();

  const dict = await getDictionary();

  return (
    <>
      <PageHeader
        crumbs={[
          { label: dict.nav.home, href: navUrl("home", lang) },
          { label: dict.nav.eservices, href: navUrl("eservices", lang) },
          { label: localize(system.name, lang) },
        ]}
        eyebrow={lang === "th" ? "บริการอิเล็กทรอนิกส์" : "Electronic services"}
        title={localize(system.name, lang)}
        subtitle={localize(system.description, lang)}
      />

      <section className="bg-background">
        <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-14 sm:px-6 lg:py-16">
          {service === "tax" && <TaxServicePage lang={lang} />}
          {service === "permits" && <PermitServicePage lang={lang} />}
          {service === "licenses" && <LicenseServicePage lang={lang} />}
          {service === "certificates" && <CertificateServicePage lang={lang} />}
        </div>
      </section>
    </>
  );
}
