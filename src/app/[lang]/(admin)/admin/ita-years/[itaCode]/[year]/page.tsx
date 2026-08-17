import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { ItaYearEditor } from "@/components/ita/ItaYearEditor";
import { getDictionary, getLocale } from "@/i18n/request";
import { buildMetadata } from "@/lib/seo";
import {
  getIndicators,
  getInternalUrlOptions,
  getItaYearAdminRecord,
} from "@/lib/data-service";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ itaCode: string; year: string }>;
}): Promise<Metadata> {
  const { itaCode, year } = await params;
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  const isNew = year === "new";
  return buildMetadata({
    lang,
    path: `admin/ita-years/${itaCode}/${year}`,
    title: isNew ? dict.admin.itaYearEditor.newYear : dict.admin.itaYearEditor.editYear,
    description: dict.admin.itaYearEditor.subtitle,
  });
}

/**
 * Admin editor for one ITA year disclosure. `year = "new"` opens the editor
 * in create mode for the given indicator code; any other value loads the
 * matching `ita_year` record (plus its `ita_documents` attachments). Saving
 * goes through `saveItaYearDocument` (admin-guarded server action,
 * audit-logged). Guarded by the admin layout
 * (src/app/[lang]/(admin)/admin/layout.tsx).
 */
export default async function ItaYearEditorAdminPage({
  params,
}: {
  params: Promise<{ itaCode: string; year: string }>;
}) {
  const { itaCode, year } = await params;
  const isNew = year === "new";

  // Normalize the code to the canonical O-code (e.g. "o1" → "O1") so the
  // edit URL is stable and the query always matches the stored value.
  const normalizedCode = itaCode.trim().toUpperCase();
  const parsedYear = isNew ? null : Number(year);

  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  const [indicators, record, internalUrlOptions] = await Promise.all([
    getIndicators(),
    isNew || !parsedYear
      ? Promise.resolve(undefined)
      : getItaYearAdminRecord(normalizedCode, parsedYear),
    getInternalUrlOptions(lang),
  ]);

  const topic = indicators.find(
    (indicator) => indicator.itaCode.toUpperCase() === normalizedCode,
  );
  if (!topic) notFound();
  if (!isNew && (!parsedYear || Number.isNaN(parsedYear) || !record)) {
    notFound();
  }

  const pageTitle = isNew
    ? `${dict.admin.itaYearEditor.newYear} — ITA ${normalizedCode}`
    : `${dict.admin.itaYearEditor.editYear} — ITA ${normalizedCode} (${record!.year})`;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        ITA {normalizedCode}
      </p>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {pageTitle}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {dict.admin.itaYearEditor.subtitle}
      </p>

      <Link
        href={`/${lang}/admin/ita-years`}
        className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {dict.admin.itaYearEditor.back}
      </Link>

      <ItaYearEditor
        dict={dict}
        lang={lang}
        itaCode={normalizedCode}
        topicTitle={topic.title}
        isNew={isNew}
        initialRecord={record ?? null}
        internalUrlOptions={internalUrlOptions}
      />
    </div>
  );
}
