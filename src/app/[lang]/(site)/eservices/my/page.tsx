import type { Metadata } from "next";

import { PageHeader } from "@/components/PageHeader";
import { MySubmissionsLookup } from "@/components/eservices/MySubmissionsLookup";
import { getDictionary, getLocale } from "@/i18n/request";
import { navUrl } from "@/lib/nav-url";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "/eservices/my",
    title: dict.eservices.myTitle,
    description: dict.eservices.mySubtitle,
  });
}

/**
 * Public "my submissions" page — applicants enter the email they applied
 * with to see every request (tracking code, service, status, current step)
 * with a link to the full tracking timeline for each.
 */
export default async function EServiceMyPage() {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);

  return (
    <>
      <PageHeader
        crumbs={[
          { label: dict.nav.home, href: navUrl("home", lang) },
          { label: dict.nav.eservices, href: navUrl("eservices", lang) },
          { label: dict.eservices.myTitle },
        ]}
        eyebrow={dict.eservices.eyebrow}
        title={dict.eservices.myTitle}
        subtitle={dict.eservices.mySubtitle}
      />
      <section className="bg-background">
        <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 lg:py-16">
          <MySubmissionsLookup dict={dict} lang={lang} />
        </div>
      </section>
    </>
  );
}
