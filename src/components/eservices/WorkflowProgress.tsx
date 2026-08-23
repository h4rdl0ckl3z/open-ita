/**
 * OpenITA — Reusable workflow progress indicator.
 *
 * Renders a horizontal step bar with completed / current / pending states.
 * Used by PermitServicePage and LicenseServicePage (and any future service
 * that has a multi-step approval workflow).
 */
"use client";

import { CheckCircle2 } from "lucide-react";
import { getLocalizedText } from "@/lib/i18n-utils";

export interface WorkflowStep {
  th: string;
  en: string;
}

interface WorkflowProgressProps {
  steps: WorkflowStep[];
  currentStep: number;
  /** When true, all steps are shown as completed. */
  approved?: boolean;
  lang: "th" | "en";
}

export function WorkflowProgress({
  steps,
  currentStep,
  approved = false,
  lang,
}: WorkflowProgressProps) {
  return (
    <div className="flex items-center gap-2">
      {steps.map((step, i) => {
        const stepNum = i + 1;
        const completed =
          approved || currentStep > stepNum;
        const current =
          currentStep === stepNum && !approved;

        return (
          <div key={i} className="flex flex-1 items-center gap-2">
            <div
              className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                completed
                  ? "bg-primary text-primary-foreground"
                  : current
                    ? "bg-primary/20 text-primary ring-2 ring-primary"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              {completed ? (
                <CheckCircle2 className="size-4" />
              ) : (
                stepNum
              )}
            </div>
            <span
              className={`text-xs ${
                current
                  ? "font-medium text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              {getLocalizedText(step, lang)}
            </span>
            {i < steps.length - 1 && (
              <div
                className={`h-0.5 flex-1 ${
                  completed ? "bg-primary" : "bg-muted"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
