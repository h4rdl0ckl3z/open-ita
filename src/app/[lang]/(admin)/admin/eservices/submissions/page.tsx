import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { BasicSubmissionsManager } from "@/components/eservices/BasicSubmissionsManager";
import { getDictionary, getLocale } from "@/i18n/request";
import { getBasicEServiceSubmissionsForAdmin } from "@/lib/data-service";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin/eservices/submissions",
    title: dict.admin.basicEServiceSubmissions.title,
    description: dict.admin.basicEServiceSubmissions.subtitle,
  });
}

/**
 * Admin review of citizen submissions to the on-site basic e-services
 * (Approach-1 flow, docs/eservices/build_in.md). Guards/actions live in
 * `e-service-basic-actions`; this page is itself protected by the admin
 * layout.
 */
export default async function BasicEServiceSubmissionsPage() {
  const [dict, lang, rows] = await Promise.all([
    getDictionary(),
    getLocale(),
    getBasicEServiceSubmissionsForAdmin(),
  ]);
  const t = dict.admin.basicEServiceSubmissions;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <Link
        href={`/${lang}/admin/eservices`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {t.back}
      </Link>
      <p className="mt-6 text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {t.title}
      </p>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {t.title}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {t.subtitle}
      </p>

      <div className="mt-8">
        <BasicSubmissionsManager rows={rows} dict={dict} lang={lang} />
      </div>
    </div>
  );
}
