"use client";

import { useSyncExternalStore } from "react";
import { Download, Share, Smartphone, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/i18n/request";

/** Storage key remembering that the visitor dismissed the install prompt. */
export const INSTALL_DISMISS_KEY = "openita-install-dismissed";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type InstallMode = "hidden" | "android" | "ios";

// --- module-level store (client only) ---------------------------------------
let mode: InstallMode = "hidden";
let dismissed = false;
let installEvent: BeforeInstallPromptEvent | null = null;
let initialized = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function setMode(next: InstallMode) {
  mode = next;
  emit();
}

/** Hides the prompt for good (this session + persisted). */
function dismiss() {
  dismissed = true;
  try {
    localStorage.setItem(INSTALL_DISMISS_KEY, "1");
  } catch {
    // Persistence is best-effort.
  }
  installEvent = null;
  setMode("hidden");
}

function isIOS() {
  const { userAgent, platform, maxTouchPoints } = navigator;
  // iPadOS 13+ reports itself as a Macintosh, so also check for a touchscreen.
  const iOS =
    /iPad|iPhone|iPod/.test(userAgent) ||
    (platform === "MacIntel" && maxTouchPoints > 1);
  return iOS && !(window as Window & { MSStream?: unknown }).MSStream;
}

function onBeforeInstallPrompt(event: Event) {
  event.preventDefault();
  if (dismissed) return;
  installEvent = event as BeforeInstallPromptEvent;
  setMode("android");
}

function onAppInstalled() {
  dismissed = true;
  try {
    localStorage.setItem(INSTALL_DISMISS_KEY, "1");
  } catch {
    // Persistence is best-effort.
  }
  installEvent = null;
  setMode("hidden");
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
  window.addEventListener("appinstalled", onAppInstalled);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.removeEventListener("appinstalled", onAppInstalled);
  };
}

function getSnapshot(): InstallMode {
  // First client call: resolve the browser facts that never change. The
  // server never runs this (getServerSnapshot is used for SSR/hydration), so
  // the card only appears after hydration — no pre-paint script needed.
  if (!initialized) {
    initialized = true;
    try {
      dismissed = localStorage.getItem(INSTALL_DISMISS_KEY) !== null;
    } catch {
      dismissed = false;
    }
    if (!dismissed && !window.matchMedia("(display-mode: standalone)").matches) {
      if (isIOS()) mode = "ios";
    }
  }
  return mode;
}

function getServerSnapshot(): InstallMode {
  return "hidden";
}

async function handleInstall() {
  if (!installEvent) return;
  try {
    await installEvent.prompt();
    await installEvent.userChoice;
  } catch {
    // Native prompt unavailable — nothing to do.
  }
  dismiss();
}

/**
 * Install-to-home-screen prompt. Chromium/Android shows an "Install app"
 * button driven by `beforeinstallprompt`; iOS gets the Share → Add to Home
 * Screen instructions (no install event exists there). Hidden when the app is
 * already installed (standalone mode), on browsers without installability, or
 * after the visitor dismisses it (persisted under `openita-install-dismissed`).
 *
 * State flows through useSyncExternalStore with a "hidden" server snapshot, so
 * the server HTML never contains the card (no hydration mismatch, no init
 * script) — exactly the CookieConsent pattern in reverse.
 */
export function InstallPrompt({ dict }: { dict: Dictionary }) {
  const mode = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (mode === "hidden") return null;

  const isIos = mode === "ios";

  return (
    <aside
      role="region"
      aria-label={dict.install.title}
      className="fixed left-4 z-40 w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-border bg-card/95 p-4 shadow-2xl shadow-black/15 backdrop-blur-md animate-in fade-in slide-in-from-bottom-4 duration-300 bottom-[calc(6rem+env(safe-area-inset-bottom,0px))] sm:left-6 lg:bottom-6"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
        >
          <Smartphone className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-heading text-sm font-semibold text-foreground">
            {dict.install.title}
          </h2>
          {isIos ? (
            <p className="mt-1 flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
              <Share className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
              <span>{dict.install.iosHint}</span>
            </p>
          ) : (
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {dict.install.body}
            </p>
          )}
          {!isIos && (
            <Button
              type="button"
              size="sm"
              onClick={handleInstall}
              className="mt-3 min-h-9 gap-2"
            >
              <Download className="size-4" aria-hidden />
              {dict.install.cta}
            </Button>
          )}
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label={dict.install.dismiss}
          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </aside>
  );
}
