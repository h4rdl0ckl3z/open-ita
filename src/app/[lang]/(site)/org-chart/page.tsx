import type { Metadata } from "next";

import { PageHeader } from "@/components/PageHeader";
import { OrgChartCanvas } from "@/components/org-chart/OrgChartCanvas";
import { getDictionary, getLocale } from "@/i18n/request";
import { navUrl } from "@/lib/nav-url";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "/org-chart",
    title: dict.orgChart.title,
    description: dict.orgChart.subtitle,
  });
}

/**
 * Public organizational chart (/org-chart) — read-only render of the
 * `org_chart_nodes` tree (the ITA O1 structure). The interactive canvas
 * lives in OrgChartCanvas; the admin editor at /admin/org-chart manages it.
 */
export default async function OrgChartPage() {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);

  return (
    <>
      <PageHeader
        crumbs={[
          { label: dict.nav.home, href: navUrl("home", lang) },
          { label: dict.orgChart.title },
        ]}
        eyebrow={dict.orgChart.eyebrow}
        title={dict.orgChart.title}
        subtitle={dict.orgChart.subtitle}
      />

      <section className="bg-background">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
          <p className="mb-6 max-w-3xl text-base leading-relaxed text-muted-foreground">
            {dict.orgChart.intro}
          </p>
          <OrgChartCanvas dict={dict} lang={lang} />
        </div>
      </section>
    </>
  );
}
