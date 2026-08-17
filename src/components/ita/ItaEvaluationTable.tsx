import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  FileText,
  Gauge,
  Link2,
  TrendingUp,
} from "lucide-react";

import { PdfPreviewButton } from "@/components/ita/PdfEmbed";
import { isEmbeddablePdf } from "@/lib/pdf-url";

import type {
  ItaYearEvaluation,
  ItaYearEvaluationDocument,
  ItaYearEvaluationIndicator,
} from "@/lib/data-service";
import { itaDocUrl } from "@/lib/nav-url";
import { getLocalizedText } from "@/lib/i18n-utils";
import { cn } from "@/lib/utils";
import type { ItaGroup, ItaStatus } from "@/types/ita";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";

const GROUP_ORDER: ItaGroup[] = ["basic", "procurement", "hr", "integrity"];

/** Official ITA passing threshold (score) used for the year summary chip. */
const PASS_THRESHOLD = 85;

const STATUS_STYLES: Record<ItaStatus, string> = {
  published:
    "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 dark:text-emerald-300",
  preparing: "bg-gold/15 text-gold-foreground ring-gold/40 dark:text-gold",
  pending: "bg-muted text-muted-foreground ring-border dark:text-muted-foreground",
};

function StatusBadge({ status, label }: { status: ItaStatus; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ring-1",
        STATUS_STYLES[status],
      )}
    >
      {label}
    </span>
  );
}

/** Score pill — emerald ≥80, gold 60–79, amber <60 (WCAG-friendly). */
function ScorePill({ score }: { score: number | null }) {
  if (score === null) {
    return <span className="text-xs text-muted-foreground">—</span>;
  }
  return (
    <span
      className={cn(
        "inline-flex min-w-12 items-center justify-center rounded-lg px-2 py-1 font-mono text-sm font-bold tabular-nums",
        score >= 80 && "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        score >= 60 &&
          score < 80 &&
          "bg-gold/15 text-gold-foreground dark:text-gold",
        score < 60 && "bg-amber-500/10 text-amber-700 dark:text-amber-400",
      )}
    >
      {score}
    </span>
  );
}

/** File size label — mirrors the admin file-size format (e.g. "1.2 MB"). */
function fileSizeLabel(bytes: number | null): string | null {
  if (bytes === null || bytes <= 0) return null;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

/**
 * One evidence line in an indicator's dossier — a numbered, monospaced
 * ledger entry (index · title · type chip · size) with the left rule chain
 * that visually ties the indicator to its disclosures.
 */
function EvidenceLine({
  dict,
  lang,
  index,
  doc,
}: {
  dict: Dictionary;
  lang: Locale;
  index: number;
  doc: ItaYearEvaluationDocument;
}) {
  const t = dict.itaEvaluation;
  const isExternal = doc.documentType === "external_url";
  const typeChip = isExternal
    ? t.typeExternal
    : (doc.fileType ?? t.typeUpload).toUpperCase();

  return (
    <li className="space-y-1.5">
      <div className="flex items-center gap-3">
        <span className="w-7 shrink-0 text-right font-mono text-[11px] text-muted-foreground/70">
          {String(index).padStart(2, "0")}
        </span>
        <a
          href={doc.documentUrl}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="group/ev flex min-w-0 flex-1 items-center gap-2 text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
        >
          <span className="min-w-0 flex-1 truncate font-medium text-foreground transition-colors group-hover/ev:text-primary">
            {getLocalizedText(doc.title, lang)}
          </span>
          <span className="hidden shrink-0 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground sm:inline">
            {typeChip}
          </span>
          {fileSizeLabel(doc.fileSize) && (
            <span className="hidden shrink-0 font-mono text-[11px] text-muted-foreground/70 md:inline">
              {fileSizeLabel(doc.fileSize)}
            </span>
          )}
          <ArrowUpRight
            className="size-3.5 shrink-0 text-muted-foreground/60 transition-transform duration-200 group-hover/ev:translate-x-0.5 group-hover/ev:-translate-y-0.5 group-hover/ev:text-primary"
            aria-hidden
          />
        </a>
        {/* In-browser preview for local PDF disclosures — assessors verify the
            evidence without leaving the dossier (`docs/update/1.md` §1). */}
        {!isExternal && isEmbeddablePdf(doc.documentUrl) && (
          <PdfPreviewButton
            url={doc.documentUrl}
            title={getLocalizedText(doc.title, lang)}
            labels={{
              view: t.viewDocument,
              open: t.openNewTab,
              download: dict.docDetail.download,
              close: t.closePreview,
            }}
            className="shrink-0"
          />
        )}
      </div>
    </li>
  );
}

/**
 * Related links row — the internal (org page/system) and external (source)
 * URLs attached to an indicator's year record, rendered as quiet chips so
 * the assessor can jump straight to the live source without hunting.
 */
function IndicatorLinks({
  dict,
  item,
}: {
  dict: Dictionary;
  item: ItaYearEvaluationIndicator;
}) {
  const t = dict.itaEvaluation;
  if (!item.internalUrl && !item.externalUrl) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 px-4 pt-2 sm:px-5">
      {item.internalUrl && (
        <a
          href={item.internalUrl}
          className="group/link inline-flex max-w-full items-center gap-1.5 rounded-full bg-primary/5 px-2.5 py-1 text-xs font-medium text-foreground ring-1 ring-primary/15 transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
        >
          <Link2 className="size-3.5 shrink-0 text-primary" aria-hidden />
          <span className="truncate">{t.internalLink}</span>
          <ArrowUpRight
            className="size-3 shrink-0 text-muted-foreground/60 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
            aria-hidden
          />
        </a>
      )}
      {item.externalUrl && (
        <a
          href={item.externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group/link inline-flex max-w-full items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground ring-1 ring-border transition-colors hover:bg-muted/70 hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
        >
          <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
          <span className="truncate">{t.externalLink}</span>
          <ArrowUpRight
            className="size-3 shrink-0 text-muted-foreground/60 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
            aria-hidden
          />
        </a>
      )}
    </div>
  );
}

/** One indicator dossier card — header row + related links + evidence chain or gap line. */
function IndicatorCard({
  dict,
  lang,
  item,
}: {
  dict: Dictionary;
  lang: Locale;
  item: ItaYearEvaluationIndicator;
}) {
  const t = dict.itaEvaluation;
  const statusLabel: Record<ItaStatus, string> = {
    published: dict.ita.published,
    preparing: dict.ita.preparing,
    pending: dict.ita.pending,
  };

  return (
    <article className="border-b border-border last:border-b-0">
      {/* Header row */}
      <Link
        href={itaDocUrl(lang, item.itaCode)}
        className="group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-muted/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:px-5"
      >
        <span className="w-14 shrink-0 font-mono text-xs font-bold tracking-wide text-primary">
          {item.itaCode.toUpperCase()}
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground transition-colors group-hover:text-primary">
          {getLocalizedText(item.title, lang)}
        </span>
        <span className="hidden shrink-0 items-center gap-1.5 text-xs text-muted-foreground sm:flex">
          <FileText className="size-3.5" aria-hidden />
          {item.documents.length}
        </span>
        <span className="hidden shrink-0 md:block">
          {item.status ? (
            <StatusBadge status={item.status} label={statusLabel[item.status]} />
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          )}
        </span>
        <ScorePill score={item.score} />
      </Link>

      {/* Related links (internal / external URLs) */}
      <IndicatorLinks dict={dict} item={item} />

      {/* Evidence chain / gap line */}
      {item.documents.length > 0 ? (
        <ul className="mt-1 space-y-2 border-l border-border/70 bg-muted/15 px-4 py-3 pl-6 sm:px-5 sm:pl-9">
          {item.documents.map((doc, index) => (
            <EvidenceLine
              key={`${item.itaCode}-${doc.sortOrder}-${index}`}
              dict={dict}
              lang={lang}
              index={index + 1}
              doc={doc}
            />
          ))}
        </ul>
      ) : (
        <div className="mt-1 border-l-2 border-dashed border-border/70 px-4 py-2.5 sm:px-5 sm:pl-9">
          <p className="text-xs text-muted-foreground/80 italic">
            {t.noDocs}
          </p>
        </div>
      )}
    </article>
  );
}

/**
 * Per-year ITA review dossier. Grounded in the assessor's actual job —
 * verifying which indicators have disclosed evidence — so every indicator
 * card carries its attached documents as a ruled, numbered ledger (the
 * evidence chain), and indicators with nothing disclosed show a dashed gap
 * line instead of disappearing. Summary cards on top give the year's
 * average against the official ITA threshold, plus coverage counts.
 */
export function ItaEvaluationTable({
  dict,
  lang,
  evaluation,
}: {
  dict: Dictionary;
  lang: Locale;
  evaluation: ItaYearEvaluation;
}) {
  const t = dict.itaEvaluation;
  const { summary } = evaluation;
  const passesThreshold =
    summary.averageScore !== null && summary.averageScore >= PASS_THRESHOLD;

  return (
    <div className="space-y-8">
      {/* Summary strip */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <TrendingUp className="size-4 text-gold" aria-hidden />
            <span className="text-xs font-semibold tracking-wide uppercase">
              {t.avgScore}
            </span>
          </div>
          <div className="mt-2 flex items-end gap-2">
            <p className="font-heading text-3xl font-bold tabular-nums text-foreground">
              {summary.averageScore !== null ? (
                <>
                  {summary.averageScore}
                  <span className="text-base font-medium text-muted-foreground">
                    /100
                  </span>
                </>
              ) : (
                "—"
              )}
            </p>
            {summary.averageScore !== null && (
              <span
                className={cn(
                  "mb-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1",
                  passesThreshold
                    ? "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 dark:text-emerald-300"
                    : "bg-amber-500/10 text-amber-700 ring-amber-500/25 dark:text-amber-400",
                )}
              >
                <CheckCircle2 className="size-3" aria-hidden />
                {passesThreshold ? t.thresholdPass : t.thresholdFail}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {t.scoredOf
              .replace("{n}", String(summary.scoredCount))
              .replace("{total}", String(summary.total))}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Gauge className="size-4 text-gold" aria-hidden />
            <span className="text-xs font-semibold tracking-wide uppercase">
              {t.progressLabel}
            </span>
          </div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-gold transition-all"
              style={{
                width: `${summary.total ? (summary.scoredCount / summary.total) * 100 : 0}%`,
              }}
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {t.scoredOf
              .replace("{n}", String(summary.scoredCount))
              .replace("{total}", String(summary.total))}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <FileText className="size-4 text-gold" aria-hidden />
            <span className="text-xs font-semibold tracking-wide uppercase">
              {t.documentsLabel}
            </span>
          </div>
          <p className="mt-2 font-heading text-3xl font-bold tabular-nums text-foreground">
            {summary.withDocuments}
            <span className="text-base font-medium text-muted-foreground">
              /{summary.total}
            </span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t.withDocumentsDesc}
          </p>
        </div>
      </div>

      {/* Banded dossier sections */}
      {GROUP_ORDER.map((group) => {
        const items = evaluation.indicators.filter(
          (item) => item.group === group,
        );
        if (items.length === 0) return null;
        const groupDict = dict.ita.groups[group];
        const withDocs = items.filter((item) => item.documents.length > 0)
          .length;
        return (
          <section
            key={group}
            className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
          >
            <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-border bg-muted/30 px-4 py-3 sm:px-5">
              <h2 className="font-heading text-base font-bold text-foreground">
                {groupDict.label}
              </h2>
              <span className="font-mono text-xs font-semibold text-gold">
                {groupDict.range}
              </span>
              <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-background/70 px-2 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground ring-1 ring-border">
                <Link2 className="size-3" aria-hidden />
                {t.withDocsOf
                  .replace("{n}", String(withDocs))
                  .replace("{total}", String(items.length))}
              </span>
              <p className="w-full text-xs text-muted-foreground sm:w-auto sm:flex-1 sm:text-right">
                {groupDict.desc}
              </p>
            </header>
            <div>
              {items.map((item) => (
                <IndicatorCard
                  key={item.itaCode}
                  dict={dict}
                  lang={lang}
                  item={item}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
