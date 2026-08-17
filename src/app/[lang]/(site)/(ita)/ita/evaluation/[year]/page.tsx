import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FileDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ItaEvaluationNav } from "@/components/ita/ItaEvaluationNav";
import { ItaEvaluationTable } from "@/components/ita/ItaEvaluationTable";
import { getDictionary, getLocale } from "@/i18n/request";
import { getItaYearEvaluation } from "@/lib/data-service";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ year: string }>;
}): Promise<Metadata> {
  const { year } = await params;
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: `ita/evaluation/${year}`,
    title: dict.itaEvaluation.title,
    description: dict.itaEvaluation.subtitle,
  });
}

/**
 * Per-year ITA evaluation page — built from `ita_year`: the year navigation
 * (`ItaEvaluationNav`, driven by the distinct fiscal years), a summary card
 * and the grouped O1–O41 indicator table for external assessment / review.
 * The data mirrors what `/api/ita/[code]` exposes per indicator, aggregated
 * for one year.
 */
export default async function ItaEvaluationYearPage({
  params,
}: {
  params: Promise<{ year: string }>;
}) {
  const { year } = await params;
  const yearNumber = Number.parseInt(year, 10);
  if (!Number.isInteger(yearNumber)) notFound();

  const [dict, lang, evaluation] = await Promise.all([
    getDictionary(),
    getLocale(),
    getItaYearEvaluation(yearNumber),
  ]);
  if (!evaluation) notFound();
  const t = dict.itaEvaluation;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {t.eyebrow}
      </p>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {t.title} {evaluation.year}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {t.subtitle}
      </p>

      {/* On-demand annual report PDF — same dossier as this page, rendered
          by GET /api/reports/ita-pdf (React-PDF, logged in generated_pdf_logs). */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button asChild>
          <a
            href={`/api/reports/ita-pdf?year=${evaluation.year}&lang=${lang}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FileDown data-icon="inline-start" aria-hidden />
            {t.downloadReport}
          </a>
        </Button>
        <span className="text-xs text-muted-foreground">
          {t.fiscalYear} {evaluation.year} · O1–O41
        </span>
      </div>

      <div className="mt-8">
        <ItaEvaluationNav
          dict={dict}
          lang={lang}
          years={evaluation.years}
          currentYear={evaluation.year}
        />
      </div>

      <div className="mt-8">
        <ItaEvaluationTable dict={dict} lang={lang} evaluation={evaluation} />
      </div>
    </main>
  );
}
