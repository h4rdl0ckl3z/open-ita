"use client";

/**
 * OpenITA — Tracking lookup for basic e-service submissions.
 *
 * Applicant enters the `TRK-…` code from their acknowledgement; the server
 * action returns the submission with its service, approval steps and audit
 * trail. Supports an initial code via the `?code=` query param so results are
 * shareable.
 */
import { useState } from "react";
import {
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  Loader2,
  Search,
  SearchX,
  User,
  XCircle,
} from "lucide-react";

import { getSubmissionByTrackingCode } from "@/app/actions/e-service-basic-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Dictionary } from "@/i18n/request";
import { getLocalizedText } from "@/lib/i18n-utils";
import { cn } from "@/lib/utils";
import type {
  BasicEServiceApprovalStepRow,
  BasicEServiceAuditLogRow,
  BasicEServiceRow,
  BasicEServiceSubmissionRow,
} from "@/db/schema/e-service-basic";

type LookupResult = {
  submission: BasicEServiceSubmissionRow;
  service: BasicEServiceRow | undefined;
  steps: BasicEServiceApprovalStepRow[];
  auditLogs: BasicEServiceAuditLogRow[];
};

const STATUS_STYLES: Record<string, string> = {
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  in_review:
    "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300",
  approved:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300",
  rejected: "border-destructive/30 bg-destructive/10 text-destructive",
};

const STEP_STYLES: Record<string, string> = {
  pending: "border-border bg-card text-muted-foreground",
  approved: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  rejected: "border-destructive/30 bg-destructive/10 text-destructive",
  skipped: "border-border bg-muted text-muted-foreground opacity-60",
};

export function BasicEServiceTracker({
  dict,
  lang,
  initialCode,
}: {
  dict: Dictionary;
  lang: string;
  initialCode?: string;
}) {
  const t = dict.eservices;
  const [code, setCode] = useState(initialCode ?? "");
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState<LookupResult | null>(null);
  const [notFound, setNotFound] = useState(false);

  async function handleSearch(nextCode?: string) {
    const target = (nextCode ?? code).trim().toUpperCase();
    if (!target) return;
    setSearching(true);
    setResult(null);
    setNotFound(false);
    try {
      const data = await getSubmissionByTrackingCode(target);
      if (!data) {
        setNotFound(true);
      } else {
        setResult(data);
      }
    } catch {
      setNotFound(true);
    } finally {
      setSearching(false);
    }
  }

  return (
    <div className="space-y-6">
      <form
        className="flex flex-col gap-3 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          handleSearch();
        }}
      >
        <label className="sr-only" htmlFor="basic-esvc-track-code">
          {t.trackPlaceholder}
        </label>
        <Input
          id="basic-esvc-track-code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder={t.trackPlaceholder}
          className="font-mono"
        />
        <Button type="submit" disabled={searching} className="shrink-0">
          {searching ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : (
            <Search data-icon="inline-start" aria-hidden />
          )}
          {t.trackSubmit}
        </Button>
      </form>

      {notFound && (
        <div className="rounded-2xl border border-border bg-card p-6 text-center">
          <SearchX className="mx-auto size-8 text-muted-foreground" aria-hidden />
          <p className="mt-3 text-sm text-muted-foreground">{t.trackNotFound}</p>
        </div>
      )}

      {result && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  {t.trackCodeLabel}
                </p>
                <p className="font-mono text-xl font-bold text-primary">
                  {result.submission.trackingCode}
                </p>
              </div>
              <Badge
                variant="outline"
                className={cn(
                  "rounded-full font-medium",
                  STATUS_STYLES[result.submission.status],
                )}
              >
                {t.status[result.submission.status]}
              </Badge>
            </div>

            <dl className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
              <div className="flex gap-3">
                <BadgeCheck className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                <div>
                  <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    {t.trackServiceLabel}
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-foreground">
                    {result.service
                      ? getLocalizedText(result.service.title, lang)
                      : "—"}
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <User className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                <div>
                  <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    {t.trackApplicantLabel}
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-foreground">
                    {result.submission.applicantName}
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <CalendarClock className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                <div>
                  <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    {t.trackSubmittedLabel}
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-foreground">
                    {new Date(result.submission.submittedAt).toLocaleString(
                      lang === "en" ? "en-GB" : "th-TH",
                    )}
                  </dd>
                </div>
              </div>
            </dl>

            {result.submission.adminResponse && (
              <div className="mt-5 rounded-xl border border-primary/20 bg-primary/5 p-4">
                <p className="text-[11px] font-semibold tracking-wide text-primary uppercase">
                  {t.trackAdminResponseLabel}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-foreground">
                  {result.submission.adminResponse}
                </p>
              </div>
            )}
          </div>

          {result.steps.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-6">
              <h2 className="font-heading text-base font-bold text-foreground">
                {t.trackTimelineLabel}
              </h2>
              <ol className="mt-4 space-y-3">
                {result.steps.map((step) => (
                  <li
                    key={step.id}
                    className={cn(
                      "flex items-start gap-3 rounded-xl border p-4",
                      STEP_STYLES[step.status],
                    )}
                  >
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-xs font-bold text-primary">
                      {step.stepOrder}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        {getLocalizedText(step.stepName, lang)}
                      </p>
                      {step.remarks && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {step.remarks}
                        </p>
                      )}
                    </div>
                    <span className="ml-auto shrink-0 text-xs font-medium">
                      {t.stepStatus[step.status]}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {result.auditLogs.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-6">
              <h2 className="font-heading text-base font-bold text-foreground">
                {t.trackAuditLabel}
              </h2>
              <ul className="mt-4 space-y-2">
                {result.auditLogs.map((log) => (
                  <li
                    key={log.id}
                    className="flex items-center gap-3 text-sm text-muted-foreground"
                  >
                    {log.action === "REJECT" ? (
                      <XCircle className="size-4 shrink-0 text-destructive" aria-hidden />
                    ) : (
                      <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
                    )}
                    <span className="font-medium text-foreground">{log.action}</span>
                    <span className="ml-auto text-xs">
                      {new Date(log.createdAt).toLocaleString(
                        lang === "en" ? "en-GB" : "th-TH",
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
