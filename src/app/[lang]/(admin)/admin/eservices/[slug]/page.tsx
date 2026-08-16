import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { EServiceEditor } from "@/components/eservices/EServiceEditor";
import { getDictionary, getLocale } from "@/i18n/request";
import { buildMetadata } from "@/lib/seo";
import {
  getEServiceBySlugForAdmin,
  getInternalUrlOptions,
} from "@/lib/data-service";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  const isNew = slug === "new";
  return buildMetadata({
    lang,
    path: `admin/eservices/${slug}`,
    title: isNew
      ? dict.admin.eserviceEditor.newService
      : dict.admin.eserviceEditor.editService,
    description: dict.admin.eserviceEditor.subtitle,
  });
}

/**
 * Admin editor for one e-service. `slug = "new"` opens create mode; any
 * other slug loads the matching `e_services` row (inactive rows included —
 * admins must be able to edit what is hidden). Saving goes through
 * `saveEService` (admin-guarded server action, audit-logged). Guarded by the
 * admin layout (src/app/[lang]/(admin)/admin/layout.tsx).
 */
export default async function EServiceEditorAdminPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const isNew = slug === "new";
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  const [service, internalUrlOptions] = await Promise.all([
    isNew ? Promise.resolve(undefined) : getEServiceBySlugForAdmin(slug),
    getInternalUrlOptions(lang),
  ]);
  if (!isNew && !service) notFound();
  const t = dict.admin.eserviceEditor;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {isNew ? t.newService : t.editService}
      </p>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {isNew ? t.newService : t.editService}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {t.subtitle}
      </p>

      <Link
        href={`/${lang}/admin/eservices`}
        className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {t.back}
      </Link>

      <EServiceEditor
        dict={dict}
        lang={lang}
        initialService={service ?? null}
        initialSlug={isNew ? "" : slug}
        internalUrlOptions={internalUrlOptions}
      />
    </div>
  );
}
