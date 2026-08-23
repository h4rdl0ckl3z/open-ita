"use client";

/**
 * OpenITA — Approver dashboard (`/admin/eservices/dashboard`).
 *
 * Lists submissions whose next pending approval step is routed to the
 * current user's role (or to any administrator). Role filter chips let a
 * superAdmin work through each queue; each row carries inline approve +
 * sign / reject actions (same server actions as the detail page) plus a
 * link to the full submission review.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import {
  approveAndSignStep,
  rejectSubmission,
} from "@/app/actions/e-service-basic-actions";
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

export function ApproverDashboard({
  rows,
  dict,
  lang,
  currentRole,
}: {
  rows: Row[];
  dict: Dictionary;
  lang: string;
  currentRole: string | null;
}) {
  const t = dict.admin.basicEServiceSubmissions;
  const router = useRouter();
  const [filter, setFilter] = useState<string>("mine");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  type RowWithPending = Row & {
    pendingStep: BasicEServiceApprovalStepRow;
  };
  const hasPending = (row: Row & { pendingStep: BasicEServiceApprovalStepRow | null }): row is RowWithPending =>
    row.pendingStep !== null;

  // Next pending step per submission (first step still awaiting a decision).
  const withPending = rows
    .map((row) => {
      const pendingStep = row.steps.find((step) => step.status === "pending");
      return { ...row, pendingStep: pendingStep ?? null };
    })
    .filter(hasPending);

  // A step with a null approverRole may be acted on by any administrator;
  // otherwise the actor must hold the role (superAdmin overrides).
  const isMyTask = (row: RowWithPending) => {
    const role = row.pendingStep.approverRole;
    if (currentRole === "superAdmin") return true;
    return role === null || role === currentRole;
  };

  const myTasks = withPending.filter(isMyTask);
  const visible =
    filter === "mine" ? myTasks : withPending.filter((row) => row.pendingStep.approverRole === filter);

  const roleCounts = new Map<string, number>();
  for (const row of withPending) {
    const role = row.pendingStep.approverRole ?? "";
    roleCounts.set(role, (roleCounts.get(role) ?? 0) + 1);
  }
  const roleFilters = [...roleCounts.keys()].filter((role) => role !== "");
  const roleLabel = (role: string) =>
    t.roleLabels[role as keyof typeof t.roleLabels] ?? role;

  async function handleApprove(row: RowWithPending) {
    setBusy(`${row.submission.id}:${row.pendingStep.stepOrder}`);
    setError(null);
    const result = await approveAndSignStep({
      submissionId: row.submission.id,
      stepOrder: row.pendingStep.stepOrder,
    });
    setBusy(null);
    if (result.ok) {
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  async function handleReject(row: RowWithPending) {
    const remarks = window.prompt(t.remarksPlaceholder) ?? undefined;
    if (remarks === undefined) return;
    setBusy(`${row.submission.id}:${row.pendingStep.stepOrder}`);
    setError(null);
    const result = await rejectSubmission({
      submissionId: row.submission.id,
      stepOrder: row.pendingStep.stepOrder,
      remarks,
    });
    setBusy(null);
    if (result.ok) {
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  return (
    <div>
      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
        >
          {error}
        </p>
      )}

      {/* Filter chips: mine (with count) + one per routed role */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter("mine")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
            filter === "mine"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card text-muted-foreground hover:bg-muted/40",
          )}
        >
          <ShieldCheck className="size-4" aria-hidden />
          {t.dashboard.myTasks.replace("{count}", String(myTasks.length))}
        </button>
        {roleFilters.map((role) => (
          <button
            key={role}
            type="button"
            onClick={() => setFilter(role)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
              filter === role
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-muted/40",
            )}
          >
            {roleLabel(role)}
            <span className="text-xs opacity-80">({roleCounts.get(role)})</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          {t.dashboard.empty}
        </p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  <th className="px-4 py-3">{t.trackingCol}</th>
                  <th className="px-4 py-3">{t.serviceCol}</th>
                  <th className="px-4 py-3">{t.applicantCol}</th>
                  <th className="px-4 py-3">{t.dashboard.pendingStepCol}</th>
                  <th className="px-4 py-3">{t.dashboard.assignedRoleCol}</th>
                  <th className="px-4 py-3">{t.dashboard.awaitingSince}</th>
                  <th className="px-4 py-3 text-right">{t.viewDetail}</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => {
                  const step = row.pendingStep!;
                  const busyKey = `${row.submission.id}:${step.stepOrder}`;
                  const isBusy = busy === busyKey;
                  return (
                    <tr
                      key={row.submission.id}
                      className="border-b border-border last:border-0 hover:bg-muted/20"
                    >
                      <td className="px-4 py-3">
                        <p className="font-mono text-xs font-semibold text-primary">
                          {row.submission.trackingCode}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {row.service?.serviceCode ?? "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-medium text-foreground">                          {row.service
                          ? getLocalizedText(row.service.title, lang)
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">
                          {row.submission.applicantName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {row.submission.applicantEmail || row.submission.applicantPhone}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {getLocalizedText(step.stepName, lang)}
                      </td>
                      <td className="px-4 py-3">
                        {step.approverRole ? (
                          <Badge variant="outline">{roleLabel(step.approverRole)}</Badge>
                        ) : (
                          <Badge variant="secondary">{t.dashboard.allRoles}</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {step.notifiedAt
                          ? new Date(step.notifiedAt).toLocaleString(
                              lang === "en" ? "en-US" : "th-TH",
                              { dateStyle: "short", timeStyle: "short" },
                            )
                          : new Date(row.submission.submittedAt).toLocaleDateString(
                              lang === "en" ? "en-US" : "th-TH",
                              { dateStyle: "short" },
                            )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => handleApprove(row)}
                          >
                            {isBusy ? (
                              <Loader2 className="size-3.5 animate-spin" aria-hidden />
                            ) : (
                              <CheckCircle2 className="size-3.5" aria-hidden />
                            )}
                            {t.approve}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => handleReject(row)}
                          >
                            <XCircle className="size-3.5" aria-hidden />
                            {t.reject}
                          </Button>
                          <Button
                            asChild
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-8 text-muted-foreground hover:text-primary"
                            aria-label={t.viewDetail}
                          >
                            <a
                              href={`/${lang}/admin/eservices/submissions/${row.submission.id}`}
                            >
                              <ArrowRight className="size-4" aria-hidden />
                            </a>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
