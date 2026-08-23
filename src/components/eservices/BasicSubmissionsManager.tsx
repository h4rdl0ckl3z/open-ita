"use client";

/**
 * OpenITA — Admin overview of basic e-service submissions (แนวทางที่ 1).
 *
 * Compact list screen: status + applicant + email reachability per row, a
 * batch "approve all pending" action, and CSV/PDF export of the whole list
 * with delivery status. Full review (form data, attachments, steps, audit
 * timeline, email previews, per-step approve/reject) lives on the per-
 * submission detail page (`/admin/eservices/submissions/[id]`).
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileDown,
  Loader2,
} from "lucide-react";

import { approveAllPendingSubmissions } from "@/app/actions/e-service-basic-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/i18n/request";
import { getLocalizedText } from "@/lib/i18n-utils";
import { cn } from "@/lib/utils";
import type {
  BasicSubmissionEmailRecord,
  BasicSubmissionLineRecord,
} from "@/lib/data-service";
import type {
  BasicEServiceApprovalStepRow,
  BasicEServiceRow,
  BasicEServiceSubmissionRow,
} from "@/db/schema/e-service-basic";

type Row = {
  submission: BasicEServiceSubmissionRow;
  service: BasicEServiceRow | null;
  steps: BasicEServiceApprovalStepRow[];
  emails: BasicSubmissionEmailRecord[];
  lines: BasicSubmissionLineRecord[];
};

const STATUS_STYLES: Record<string, string> = {
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  in_review:
    "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300",
  approved:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300",
  rejected: "border-destructive/30 bg-destructive/10 text-destructive",
};

const EMAIL_CHECK_STYLES: Record<string, string> = {
  ok: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  invalid: "border-destructive/30 bg-destructive/10 text-destructive",
  no_mx: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  unknown: "border-border bg-muted text-muted-foreground",
};

export function BasicSubmissionsManager({
  rows,
  dict,
  lang,
}: {
  rows: Row[];
  dict: Dictionary;
  lang: string;
}) {
  const t = dict.admin.basicEServiceSubmissions;
  const router = useRouter();
  const [batching, setBatching] = useState(false);
  const [batchMessage, setBatchMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasActionable = rows.some(
    ({ submission, steps }) =>
      (submission.status === "pending" || submission.status === "in_review") &&
      steps.some((step) => step.status === "pending"),
  );

  const exportUrl = (format: "csv" | "pdf") =>
    `/api/admin/eservices/submissions/export?format=${format}&lang=${lang}`;

  async function handleBatchApprove() {
    setBatching(true);
    setBatchMessage(null);
    setError(null);
    try {
      const response = await approveAllPendingSubmissions();
      if (response.ok) {
        setBatchMessage(t.batchDone.replace("{count}", String(response.approved)));
      } else {
        setError(response.error);
      }
      router.refresh();
    } catch {
      setError(t.actionFailed);
    } finally {
      setBatching(false);
    }
  }

  if (rows.length === 0) {
    return (
      <div>
        {error && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {error}
          </p>
        )}
        <p className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          {t.empty}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      {batchMessage && (
        <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          {batchMessage}
        </p>
      )}

      {/* Batch approve + exports */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">{t.batchApprove}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            {t.batchApproveHint}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{t.exportHint}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={handleBatchApprove} disabled={batching || !hasActionable}>
            {batching ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : (
              <CheckCircle2 data-icon="inline-start" aria-hidden />
            )}
            {batching ? t.batchBusy : t.batchApprove}
          </Button>
          <Button asChild variant="outline">
            <a href={exportUrl("csv")} download>
              <Download data-icon="inline-start" aria-hidden />
              {t.exportCsv}
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href={exportUrl("pdf")} target="_blank" rel="noreferrer">
              <FileDown data-icon="inline-start" aria-hidden />
              {t.exportPdf}
            </a>
          </Button>
        </div>
      </div>

      {/* Rows */}
      <ul className="space-y-3">
        {rows.map(({ submission, service, steps, emails, lines }) => {
          const pendingCount = steps.filter((step) => step.status === "pending").length;
          const lastDelivery = emails.length > 0
            ? emails[emails.length - 1].deliveryStatus
            : null;
          return (
            <li
              key={submission.id}
              className="rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
            >
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <p className="font-mono text-sm font-bold text-primary">
                  {submission.trackingCode}
                </p>
                <Badge variant="outline" className="rounded-full font-mono text-[10px]">
                  {service?.serviceCode ?? "—"}
                </Badge>
                <Badge
                  variant="outline"
                  className={cn(
                    "rounded-full font-medium",
                    STATUS_STYLES[submission.status],
                  )}
                >
                  {t.statuses[submission.status]}
                </Badge>
                {pendingCount > 0 && (
                  <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                    {pendingCount} {t.stepStatuses.pending}
                  </span>
                )}
                <span className="ml-auto text-xs text-muted-foreground">
                  {new Date(submission.submittedAt).toLocaleString(
                    lang === "en" ? "en-GB" : "th-TH",
                  )}
                </span>
              </div>

              <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    {t.serviceCol}
                  </dt>
                  <dd className="truncate font-medium text-foreground">
                    {service ? getLocalizedText(service.title, lang) : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    {t.applicantCol}
                  </dt>
                  <dd className="truncate font-medium text-foreground">
                    {submission.applicantName}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    {t.emailLabel}
                  </dt>
                  <dd className="flex flex-wrap items-center gap-1.5 font-medium text-foreground">
                    <span className="truncate">{submission.applicantEmail ?? "—"}</span>
                    {submission.emailCheck && (
                      <Badge
                        variant="outline"
                        className={cn(
                          "rounded-full font-medium",
                          EMAIL_CHECK_STYLES[submission.emailCheck.status],
                        )}
                      >
                        {t.emailCheckStatuses[submission.emailCheck.status]}
                      </Badge>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    {t.emailDeliveryCol}
                  </dt>
                  <dd className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-foreground">
                    {lastDelivery
                      ? t.emailStatuses[lastDelivery]
                      : t.emailEmpty}
                    {lines.length > 0 && (
                      <span
                        title={t.lineLabel}
                        className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-1.5 py-0.5 text-[10px] text-sky-700 dark:text-sky-300"
                      >
                        LINE: {t.emailStatuses[lines[lines.length - 1].deliveryStatus]}
                      </span>
                    )}
                  </dd>
                </div>
              </dl>

              <div className="mt-3 flex justify-end border-t border-border pt-3">
                <Button asChild size="sm" variant="ghost">
                  <a
                    href={`/${lang}/admin/eservices/submissions/${submission.id}`}
                    className="inline-flex items-center gap-1.5"
                  >
                    {t.viewDetail}
                    <ArrowRight data-icon="inline-end" aria-hidden />
                  </a>
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
