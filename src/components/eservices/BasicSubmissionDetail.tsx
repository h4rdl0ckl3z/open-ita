"use client";

/**
 * OpenITA — Full review of a single basic e-service submission (the admin
 * detail page `/admin/eservices/submissions/[id]`).
 *
 * Shows the complete dossier: applicant + contact info with the submit-time
 * email reachability check, the form data labeled by the service's
 * `formSchema`, attachments, the ordered approval steps, the full audit
 * timeline, and the notification emails the applicant received (re-rendered,
 * with delivery status). The pending step can be approved + digitally signed
 * or rejected inline, exactly like the list screen.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  FileText,
  Loader2,
  Mail,
  MessageCircle,
  ScrollText,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import {
  approveAndSignStep,
  rejectSubmission,
} from "@/app/actions/e-service-basic-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Dictionary } from "@/i18n/request";
import { getLocalizedText } from "@/lib/i18n-utils";
import { cn } from "@/lib/utils";
import type {
  BasicSubmissionEmailRecord,
  BasicSubmissionLineRecord,
} from "@/lib/data-service";
import type {
  BasicEServiceApprovalStepRow,
  BasicEServiceAuditLogRow,
  BasicEServiceRow,
  BasicEServiceSubmissionRow,
} from "@/db/schema/e-service-basic";

type Dossier = {
  submission: BasicEServiceSubmissionRow;
  service: BasicEServiceRow | null;
  steps: BasicEServiceApprovalStepRow[];
  auditLogs: BasicEServiceAuditLogRow[];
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

const STEP_STYLES: Record<string, string> = {
  approved:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  rejected: "border-destructive/30 bg-destructive/10 text-destructive",
  pending:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  skipped: "border-border bg-muted text-muted-foreground",
};

const DELIVERY_STYLES: Record<string, string> = {
  sent: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  skipped: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  failed: "border-destructive/30 bg-destructive/10 text-destructive",
};

const EMAIL_CHECK_STYLES: Record<string, string> = {
  ok: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  invalid: "border-destructive/30 bg-destructive/10 text-destructive",
  no_mx: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  unknown: "border-border bg-muted text-muted-foreground",
};

const AUDIT_STYLES: Record<string, string> = {
  SUBMIT: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  APPROVE_AND_SIGN:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  REJECT: "border-destructive/30 bg-destructive/10 text-destructive",
  EMAIL_SENT: "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
};

/** Demo digital-signature hash — a real integration would pass a PKI
 * certificate / signing-service hash from the server instead. */
function demoSignatureHash(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().replace(/-/g, "");
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function SectionCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="flex items-center gap-2 text-xs font-bold tracking-wide text-foreground uppercase">
        {icon}
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function BasicSubmissionDetail({
  dossier,
  dict,
  lang,
  userById,
}: {
  dossier: Dossier;
  dict: Dictionary;
  lang: string;
  /** Signer id → { name, email } (plain record — serializable to the client). */
  userById: Record<string, { name: string; email: string | null }>;
}) {
  const t = dict.admin.basicEServiceSubmissions;
  const isEn = lang === "en";
  const router = useRouter();
  const { submission, service, steps, auditLogs, emails, lines } = dossier;

  const [busy, setBusy] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState<string | null>(null);

  const pendingStep = steps.find((step) => step.status === "pending");
  const canAct =
    pendingStep &&
    (submission.status === "pending" || submission.status === "in_review");

  // Label the dynamic-form payload with the service's form schema.
  const formLabels = new Map(
    (service?.formSchema ?? []).map((field) => [
      field.name,
      getLocalizedText(field.label, lang),
    ]),
  );

  async function run(action: "approve" | "reject") {
    if (!pendingStep) return;
    setBusy(true);
    setError(null);
    try {
      const response =
        action === "approve"
          ? await approveAndSignStep({
              submissionId: submission.id,
              stepOrder: pendingStep.stepOrder,
              remarks: remarks.trim() || undefined,
              digitalSignatureHash: demoSignatureHash(),
            })
          : await rejectSubmission({
              submissionId: submission.id,
              stepOrder: pendingStep.stepOrder,
              remarks: remarks.trim() || undefined,
            });
      if (!response.ok) setError(response.error);
      router.refresh();
    } catch {
      setError(t.actionFailed);
    } finally {
      setBusy(false);
    }
  }

  const dateFmt = (value: Date | null | undefined) =>
    value
      ? new Date(value).toLocaleString(isEn ? "en-GB" : "th-TH")
      : "—";

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}

      {/* Status + key dates */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center gap-3">
          <Badge
            variant="outline"
            className={cn(
              "rounded-full px-3 py-1 font-medium",
              STATUS_STYLES[submission.status],
            )}
          >
            {t.statuses[submission.status]}
          </Badge>
          <Badge variant="outline" className="rounded-full font-mono text-[10px]">
            {service?.serviceCode ?? "—"}
          </Badge>
        </div>
        <span className="text-sm text-muted-foreground">
          {service ? getLocalizedText(service.title, lang) : "—"}
        </span>
        <dl className="ml-auto flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {t.submittedAtLabel}
            </dt>
            <dd className="font-medium text-foreground">
              {dateFmt(submission.submittedAt)}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {t.completedAtLabel}
            </dt>
            <dd className="font-medium text-foreground">
              {dateFmt(submission.completedAt)}
            </dd>
          </div>
        </dl>
      </div>

      {/* Applicant + contact */}
      <SectionCard title={t.applicantCol}>
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {t.applicantCol}
            </dt>
            <dd className="font-medium text-foreground">{submission.applicantName}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {t.phoneCol}
            </dt>
            <dd className="font-medium text-foreground">{submission.applicantPhone}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {t.emailLabel}
            </dt>
            <dd className="flex flex-wrap items-center gap-1.5 font-medium text-foreground">
              {submission.applicantEmail ?? "—"}
              {submission.emailCheck && (
                <Badge
                  variant="outline"
                  className={cn(
                    "rounded-full font-medium",
                    EMAIL_CHECK_STYLES[submission.emailCheck.status],
                  )}
                  title={t.emailCheckLabel}
                >
                  {t.emailCheckStatuses[submission.emailCheck.status]}
                </Badge>
              )}
            </dd>
            {submission.emailCheck?.detail && (
              <dd className="mt-1 text-xs text-muted-foreground">
                {t.emailCheckLabel}: {submission.emailCheck.detail}
              </dd>
            )}
          </div>
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {t.lineIdLabel}
            </dt>
            <dd className="flex flex-wrap items-center gap-1.5 font-medium text-foreground">
              {submission.lineUserId ?? "—"}
            </dd>
          </div>
        </dl>
      </SectionCard>

      {/* Form data */}
      <SectionCard title={t.dataCol}>
        {Object.keys(submission.formData).length === 0 ? (
          <p className="text-sm text-muted-foreground">—</p>
        ) : (
          <dl className="divide-y divide-border">
            {Object.entries(submission.formData).map(([key, value]) => (
              <div
                key={key}
                className="grid gap-x-6 gap-y-1 py-2.5 text-sm sm:grid-cols-[240px_1fr]"
              >
                <dt className="text-muted-foreground">{formLabels.get(key) ?? key}</dt>
                <dd className="font-medium text-foreground">
                  {String(value ?? "")}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </SectionCard>

      {/* Attachments */}
      <SectionCard title={t.attachmentsLabel}>
        {submission.attachments.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t.noAttachments}</p>
        ) : (
          <ul className="space-y-2">
            {submission.attachments.map((attachment, index) => (
              <li key={index}>
                <a
                  href={attachment.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex max-w-full items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <FileText className="size-4 shrink-0 text-primary" aria-hidden />
                  <span className="truncate">{attachment.fileName}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {attachment.fileSize > 0
                      ? `${(attachment.fileSize / 1024).toFixed(0)} KB`
                      : ""}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {/* Approval steps */}
      <SectionCard title={t.stepsLabel}>
        {steps.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t.noSteps}</p>
        ) : (
          <ol className="space-y-3">
            {steps.map((step) => (
              <li
                key={step.id}
                className="rounded-xl border border-border bg-background p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
                      STEP_STYLES[step.status],
                    )}
                  >
                    #{step.stepOrder} {getLocalizedText(step.stepName, lang)}
                  </span>
                  <Badge variant="outline" className="rounded-full font-medium">
                    {t.stepStatuses[step.status]}
                  </Badge>
                  {step.approverRole && (
                    <Badge
                      variant="outline"
                      className="rounded-full font-mono text-[10px]"
                      title={t.assignedRoleLabel}
                    >
                      {t.roleLabels[step.approverRole as keyof typeof t.roleLabels] ??
                        step.approverRole}
                    </Badge>
                  )}
                  {step.digitalSignatureHash && (
                    <span
                      title={step.digitalSignatureHash}
                      className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] text-emerald-700 dark:text-emerald-300"
                    >
                      <ShieldCheck className="size-3" aria-hidden />
                      {t.signatureLabel}
                    </span>
                  )}
                </div>
                <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                      {t.approverLabel}
                    </dt>
                    <dd className="flex flex-wrap items-center gap-2 font-medium text-foreground">
                      {userById[step.approverUserId]?.name ?? step.approverUserId}
                      {step.digitalSignatureHash && (
                        <a
                          href={`/${lang}/admin/eservices/submissions/${submission.id}/signature/${step.stepOrder}`}
                          className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
                        >
                          <ScrollText className="size-3" aria-hidden />
                          {t.certTitle}
                        </a>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                      {t.decidedAtLabel}
                    </dt>
                    <dd className="font-medium text-foreground">
                      {dateFmt(step.actionTakenAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                      {t.signatureLabel}
                    </dt>
                    <dd className="truncate font-mono text-xs text-muted-foreground">
                      {step.digitalSignatureHash ?? "—"}
                    </dd>
                  </div>
                  {step.remarks && (
                    <div className="sm:col-span-3">
                      <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                        {t.remarksPlaceholder}
                      </dt>
                      <dd className="text-sm text-foreground">{step.remarks}</dd>
                    </div>
                  )}
                </dl>
              </li>
            ))}
          </ol>
        )}
      </SectionCard>

      {/* Audit timeline */}
      <SectionCard title={t.auditLabel}>
        {auditLogs.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t.auditEmpty}</p>
        ) : (
          <ol className="relative space-y-4 border-l border-border pl-5">
            {auditLogs.map((log) => {
              const actionLabel =
                t.auditActions[log.action as keyof typeof t.auditActions] ??
                log.action;
              return (
                <li key={log.id} className="relative">
                  <span
                    className={cn(
                      "absolute top-1 -left-[27px] size-2.5 rounded-full border-2 border-background",
                      AUDIT_STYLES[log.action]?.includes("emerald")
                        ? "bg-emerald-500"
                        : AUDIT_STYLES[log.action]?.includes("destructive")
                          ? "bg-destructive"
                          : AUDIT_STYLES[log.action]?.includes("sky")
                            ? "bg-sky-500"
                            : "bg-violet-500",
                    )}
                    aria-hidden
                  />
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Badge
                      variant="outline"
                      className={cn(
                        "rounded-full font-medium",
                        AUDIT_STYLES[log.action] ?? "border-border bg-muted text-muted-foreground",
                      )}
                    >
                      {actionLabel}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {dateFmt(log.createdAt)}
                    </span>
                  </div>
                  <dl className="mt-1 grid gap-x-6 gap-y-0.5 text-sm sm:grid-cols-[auto_auto_1fr]">
                    <div>
                      <dt className="sr-only">{t.actorCol}</dt>
                      <dd className="font-medium text-foreground">{log.actorUserId}</dd>
                    </div>
                    {log.ipAddress && (
                      <div>
                        <dt className="sr-only">{t.ipCol}</dt>
                        <dd className="font-mono text-xs text-muted-foreground">
                          {log.ipAddress}
                        </dd>
                      </div>
                    )}
                    {log.metadata && Object.keys(log.metadata).length > 0 && (
                      <div>
                        <dt className="sr-only">{t.detailCol}</dt>
                        <dd className="truncate text-xs text-muted-foreground">
                          {JSON.stringify(log.metadata)}
                        </dd>
                      </div>
                    )}
                  </dl>
                </li>
              );
            })}
          </ol>
        )}
      </SectionCard>

      {/* Notification emails */}
      <SectionCard
        title={`${t.emailsLabel} (${emails.length})`}
        icon={<Mail className="size-4 text-primary" aria-hidden />}
      >
        {emails.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t.emailEmpty}</p>
        ) : (
          <ul className="space-y-3">
            {emails.map((email, index) => (
              <li
                key={index}
                className="rounded-lg border border-border bg-background p-3 text-sm"
              >
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="min-w-0">
                    <span className="text-muted-foreground">{t.emailRecipient}: </span>
                    <span className="font-medium text-foreground">{email.to}</span>
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    <span className="text-muted-foreground">{t.emailSubject}: </span>
                    {email.subject}
                  </span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "rounded-full font-medium",
                      DELIVERY_STYLES[email.deliveryStatus],
                    )}
                  >
                    {t.emailStatuses[email.deliveryStatus]}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {t.emailSentAt}: {dateFmt(email.sentAt)}
                  </span>
                </div>
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs font-medium text-primary select-none">
                    {t.emailPreview}
                  </summary>
                  <div
                    className="mt-2 max-h-80 overflow-auto rounded-lg border border-border bg-white p-4"
                    dangerouslySetInnerHTML={{ __html: email.html }}
                  />
                </details>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {/* LINE OA notifications */}
      <SectionCard
        title={`${t.lineLabel} (${lines.length})`}
        icon={<MessageCircle className="size-4 text-primary" aria-hidden />}
      >
        {lines.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t.lineEmpty}</p>
        ) : (
          <ul className="space-y-3">
            {lines.map((line, index) => (
              <li
                key={index}
                className="rounded-lg border border-border bg-background p-3 text-sm"
              >
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="min-w-0">
                    <span className="text-muted-foreground">{t.lineRecipient}: </span>
                    <span className="font-medium text-foreground">{line.to}</span>
                  </span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "rounded-full font-medium",
                      DELIVERY_STYLES[line.deliveryStatus],
                    )}
                  >
                    {t.emailStatuses[line.deliveryStatus]}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {t.emailSentAt}: {dateFmt(line.sentAt)}
                  </span>
                </div>
                <pre className="mt-2 max-h-64 overflow-auto rounded-lg border border-border bg-muted/40 p-3 font-sans text-xs whitespace-pre-wrap text-foreground">
                  {line.text}
                </pre>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {/* Actions */}
      {canAct && pendingStep ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center">
          <Input
            value={remarks}
            onChange={(event) => setRemarks(event.target.value)}
            placeholder={t.remarksPlaceholder}
            className="sm:max-w-xs"
          />
          <div className="flex gap-2">
            <Button disabled={busy} onClick={() => run("approve")}>
              {busy ? (
                <Loader2 className="animate-spin" aria-hidden />
              ) : (
                <CheckCircle2 data-icon="inline-start" aria-hidden />
              )}
              {t.approve}
            </Button>
            <Button variant="outline" disabled={busy} onClick={() => run("reject")}>
              <XCircle data-icon="inline-start" aria-hidden />
              {t.reject}
            </Button>
          </div>
        </div>
      ) : (
        <p className="rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">
          {t.noPendingAction}
        </p>
      )}
    </div>
  );
}
