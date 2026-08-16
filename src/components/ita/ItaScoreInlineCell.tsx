"use client";

import { useCallback, useRef, useState, useTransition } from "react";
import { Check, ExternalLink, Loader2, Pencil, X } from "lucide-react";

import { updateItaYearProgress } from "@/app/actions/ita-progress";
import { ITA_PASS_THRESHOLD } from "@/lib/ita-constants";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";

const STATUS_TONES: Record<string, string> = {
  published:
    "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  preparing:
    "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  pending: "border-border bg-muted/40 text-muted-foreground",
};

export type ItaScoreInlineLabels = {
  editScore: string;
  saving: string;
  saved: string;
  saveError: string;
  scorePlaceholder: string;
  openYear: string;
  statusPublished: string;
  statusPreparing: string;
  statusPending: string;
};

/**
 * One score/status cell of the ITA score-history matrix with **inline edit** —
 * click the score to type a new 0–100 value (Enter/blur saves, Escape
 * cancels) and pick the status from a compact select; both patch
 * `ita_year` via the `updateItaYearProgress` server action (admin-guarded,
 * audit-logged) and update optimistically. A small external-link button
 * still opens the full per-year editor.
 */
export function ItaScoreInlineCell({
  itaCode,
  year,
  initialScore,
  initialStatus,
  lang,
  labels,
}: {
  itaCode: string;
  year: number;
  initialScore: number | null;
  initialStatus: string | null;
  lang: Locale;
  labels: ItaScoreInlineLabels;
}) {
  const [score, setScore] = useState(initialScore);
  const [status, setStatus] = useState<string | null>(initialStatus);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [feedback, setFeedback] = useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  );
  const [, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const tone =
    score === null
      ? "text-muted-foreground"
      : score >= ITA_PASS_THRESHOLD
        ? "text-emerald-600 dark:text-emerald-400"
        : score >= 70
          ? "text-amber-600 dark:text-amber-400"
          : "text-rose-600 dark:text-rose-400";

  const beginEdit = () => {
    setDraft(score === null ? "" : String(score));
    setEditing(true);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
  };

  const commitScore = useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      if (trimmed === "") {
        // Treat empty as cancel — keep the stored value.
        setEditing(false);
        return;
      }
      const value = Number(trimmed);
      if (!Number.isFinite(value) || value < 0 || value > 100) {
        setFeedback("error");
        setEditing(false);
        return;
      }
      setEditing(false);
      setFeedback("saving");
      startTransition(async () => {
        const result = await updateItaYearProgress({
          itaCode,
          year,
          score: value,
        });
        if (result.ok) {
          setScore(value);
          setFeedback("saved");
        } else {
          setFeedback("error");
        }
        window.setTimeout(() => setFeedback("idle"), 2000);
      });
    },
    [itaCode, year],
  );

  const commitStatus = (next: string) => {
    if (next === status) return;
    setStatus(next);
    setFeedback("saving");
    startTransition(async () => {
      const result = await updateItaYearProgress({
        itaCode,
        year,
        status: next as "published" | "preparing" | "pending",
      });
      if (!result.ok) {
        // Roll back on failure.
        setStatus(status);
        setFeedback("error");
      } else {
        setFeedback("saved");
      }
      window.setTimeout(() => setFeedback("idle"), 2000);
    });
  };

  return (
    <div className="flex items-center justify-end gap-1.5">
      {editing ? (
        <input
          ref={inputRef}
          type="number"
          min={0}
          max={100}
          value={draft}
          placeholder={labels.scorePlaceholder}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={(event) => commitScore(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") commitScore(event.currentTarget.value);
            if (event.key === "Escape") setEditing(false);
          }}
          aria-label={labels.editScore}
          className="h-7 w-14 rounded-md border border-primary/40 bg-background px-1.5 text-right text-sm font-bold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        />
      ) : score === null ? (
        <span className="text-xs text-muted-foreground/50">—</span>
      ) : (
        <button
          type="button"
          onClick={beginEdit}
          title={labels.editScore}
          className={cn(
            "inline-flex items-center gap-1 rounded-md font-bold tabular-nums transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-primary",
            tone,
          )}
        >
          {score}
          <Pencil className="size-2.5 opacity-40" aria-hidden />
        </button>
      )}

      {status && (
        <select
          value={status}
          onChange={(event) => commitStatus(event.target.value)}
          aria-label={labels.editScore}
          className={cn(
            "h-6 max-w-24 cursor-pointer rounded-full border px-1.5 text-[10px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
            STATUS_TONES[status] ?? STATUS_TONES.pending,
          )}
        >
          <option value="published">
            {labels.statusPublished}
          </option>
          <option value="preparing">
            {labels.statusPreparing}
          </option>
          <option value="pending">
            {labels.statusPending}
          </option>
        </select>
      )}

      <a
        href={`/${lang}/admin/ita-years/${itaCode}/${year}`}
        title={labels.openYear}
        className="rounded p-0.5 text-muted-foreground/50 transition-colors hover:text-foreground"
      >
        <ExternalLink className="size-3" aria-hidden />
      </a>

      {feedback === "saving" && (
        <Loader2 className="size-3 animate-spin text-muted-foreground" aria-hidden />
      )}
      {feedback === "saved" && (
        <Check className="size-3 text-emerald-500" aria-label={labels.saved} />
      )}
      {feedback === "error" && (
        <X className="size-3 text-rose-500" aria-label={labels.saveError} />
      )}
    </div>
  );
}
