import type { Metadata } from "next";

import { OrgChartCanvas } from "@/components/org-chart/OrgChartCanvas";
import { getDictionary, getLocale } from "@/i18n/request";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin/org-chart",
    title: dict.admin.orgChart.title,
    description: dict.admin.orgChart.subtitle,
  });
}

/**
 * Admin editor for the organizational chart (`org_chart_nodes`) — the
 * structure citizens see on /org-chart (and ITA O1 references). The
 * interactive React Flow canvas (drag to arrange, drag a handle to
 * re-parent, add/edit/delete nodes) lives in OrgChartCanvas; every mutation
 * hits the CRUD API and is audit-logged. Guarded by the admin layout.
 */
export default async function OrgChartAdminPage() {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  const t = dict.admin.orgChart;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {t.title}
      </p>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {t.title}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {t.subtitle}
      </p>

      <div className="mt-8">
        <OrgChartCanvas dict={dict} lang={lang} editable />
      </div>
    </div>
  );
}
