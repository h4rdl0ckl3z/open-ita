"use client";

/**
 * OpenITA — Public "my submissions" lookup (page /eservices/my).
 *
 * The applicant enters the email they used when applying; the server returns
 * every submission captured under that address (newest first) with service,
 * status and the current pending step. Each row links to the tracking page
 * for the full detail + timeline.
 */
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Mail, Search } from "lucide-react";

import { getSubmissionsByApplicantEmail } from "@/app/actions/e-service-basic-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { Dictionary } from "@/i18n/request";
import { getLocalizedText } from "@/lib/i18n-utils";
import { cn } from "@/lib/utils";

type Row = NonNullable<
  Awaited<ReturnType<typeof getSubmissionsByApplicantEmail>>
>[number];

const STATUS_CLASSES: Record<string, string> = {
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  in_review:
    "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300",
  approved:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300",
  rejected: "border-destructive/30 bg-destructive/10 text-destructive",
};

export function MySubmissionsLookup({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: string;
}) {
  const t = dict.eservices;
  const [email, setEmail] = useState("");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusLabel = (status: string) =>
    status === "pending"
      ? t.statusPending
      : status === "in_review"
        ? t.statusInReview
        : status === "approved"
          ? t.statusApproved
          : t.statusRejected;

  async function lookup() {
    const address = email.trim();
    if (!address) {
      setRows(null);
      setError(t.myInvalid);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const result = await getSubmissionsByApplicantEmail(address);
      if (result === null) {
        setRows(null);
        setError(t.myInvalid);
      } else {
        setRows(result);
        setError(null);
      }
    } catch {
      setRows(null);
      setError(t.myError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Mail
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") lookup();
            }}
            placeholder={t.myEmailPlaceholder}
            className="pl-9"
            aria-label={t.myEmailPlaceholder}
          />
        </div>
        <Button onClick={lookup} disabled={busy}>
          {busy ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : (
            <Search data-icon="inline-start" aria-hidden />
          )}
          {busy ? t.myBusy : t.myLookup}
        </Button>
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}

      {rows !== null && rows.length === 0 && !error && (
        <p className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          {t.myEmpty}
        </p>
      )}

      {rows !== null && rows.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground">
            {t.myCount.replace("{count}", String(rows.length))}
          </p>
          <ul className="space-y-3">
            {rows.map(({ submission, service, currentStep }) => (
              <li
                key={submission.id}
                className="rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Link
                    href={`/${lang}/eservices/track?code=${encodeURIComponent(submission.trackingCode)}`}
                    className="font-mono text-sm font-bold text-primary hover:underline"
                  >
                    {submission.trackingCode}
                  </Link>
                  <Badge
                    variant="outline"
                    className={cn(
                      "rounded-full font-medium",
                      STATUS_CLASSES[submission.status],
                    )}
                  >
                    {statusLabel(submission.status)}
                  </Badge>
                </div>

                <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                      {t.trackServiceLabel}
                    </dt>
                    <dd className="font-medium text-foreground">
                      {service
                        ? getLocalizedText(service.title, lang)
                        : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                      {t.trackSubmittedLabel}
                    </dt>
                    <dd className="font-medium text-foreground">
                      {new Date(submission.submittedAt).toLocaleString(
                        lang === "en" ? "en-GB" : "th-TH",
                      )}
                    </dd>
                  </div>
                  {currentStep && (
                    <div className="sm:col-span-2">
                      <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                        {t.myCurrentStepLabel}
                      </dt>
                      <dd className="font-medium text-foreground">
                        {getLocalizedText(currentStep.stepName, lang)}
                      </dd>
                    </div>
                  )}
                </dl>

                <div className="mt-3 flex justify-end border-t border-border pt-3">
                  <Button asChild size="sm" variant="ghost">
                    <Link
                      href={`/${lang}/eservices/track?code=${encodeURIComponent(submission.trackingCode)}`}
                    >
                      {t.myTrackLink}
                      <ArrowRight data-icon="inline-end" aria-hidden />
                    </Link>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
