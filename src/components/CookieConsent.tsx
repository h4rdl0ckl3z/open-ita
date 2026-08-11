"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";

import { Button } from "@/components/ui/button";
import { policyUrl } from "@/lib/nav-url";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

export const CONSENT_STORAGE_KEY = "openita-consent";

export const CONSENT_CHANGE_EVENT = "openita-consent-change";

export type ConsentChoice = "all" | "essential";

/**
 * Pre-paint script: hides the banner immediately when a choice was already
 * stored, so returning visitors never see it flash (mirrors the theme/a11y
 * init-script pattern).
 */
export const consentInitScript = `(function(){try{if(localStorage.getItem("${CONSENT_STORAGE_KEY}")){var el=document.getElementById("openita-consent-banner");if(el)el.remove()}}catch(e){}})()`;

function subscribe(onChange: () => void) {
  window.addEventListener(CONSENT_CHANGE_EVENT, onChange);
  function onStorage(event: StorageEvent) {
    if (event.key !== null && event.key !== CONSENT_STORAGE_KEY) return;
    onChange();
  }
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CONSENT_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** "" = no decision yet (show banner); otherwise the stored choice. */
function getSnapshot(): string {
  try {
    return localStorage.getItem(CONSENT_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function getServerSnapshot(): string {
  return "";
}

function recordChoice(choice: ConsentChoice) {
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    // Persistence is best-effort; the banner still hides for this session.
  }
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT));
}

/**
 * Cookie-consent banner (Gov Web 3.0 / PDPA). Rendered once until the visitor
 * makes a choice, which is stored under `openita-consent`. The site only uses
 * local storage for essential preferences (theme, text size, consent) — no
 * tracking or advertising cookies.
 */
export function CookieConsent({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const choice = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (choice !== "") return null;

  return (
    <div
      id="openita-consent-banner"
      role="region"
      aria-label={dict.consent.title}
      className={cn(
        "fixed inset-x-4 z-50 rounded-2xl border border-border bg-card/95 p-5 shadow-2xl shadow-black/20 backdrop-blur-md",
        "bottom-[calc(6rem+env(safe-area-inset-bottom,0px))] lg:bottom-6 lg:left-1/2 lg:right-auto lg:w-full lg:max-w-2xl lg:-translate-x-1/2",
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
        <span
          aria-hidden
          className="hidden size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary sm:inline-flex"
        >
          <Cookie className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-heading text-base font-semibold text-foreground">
            {dict.consent.title}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {dict.consent.text}{" "}
            <Link
              href={policyUrl(lang, "cookies")}
              className="font-medium text-primary hover:underline"
            >
              {dict.consent.link}
            </Link>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => recordChoice("all")}
              className="min-h-9"
            >
              {dict.consent.acceptAll}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => recordChoice("essential")}
              className="min-h-9"
            >
              {dict.consent.essential}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
