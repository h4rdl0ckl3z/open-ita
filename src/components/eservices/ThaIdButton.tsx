"use client";

import { useState } from "react";
import { Fingerprint, Info, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/i18n/request";

/**
 * National digital ID (ThaID) sign-in button. This is a demo placeholder: it
 * reveals an explanatory notice instead of starting an authentication flow.
 * The real ThaID OAuth integration is planned with the full e-service system.
 */
export function ThaIdButton({ dict }: { dict: Dictionary }) {
  const [showNote, setShowNote] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <Button
        type="button"
        size="lg"
        onClick={() => setShowNote((value) => !value)}
        aria-expanded={showNote}
        className="h-11 rounded-full px-6"
      >
        <Fingerprint data-icon="inline-start" aria-hidden />
        {dict.eservices.sso}
      </Button>
      {showNote && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm leading-relaxed text-foreground"
        >
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          <span className="flex-1">{dict.eservices.ssoNote}</span>
          <button
            type="button"
            onClick={() => setShowNote(false)}
            aria-label={dict.eservices.ssoClose}
            className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
