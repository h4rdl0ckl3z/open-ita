"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Bell, BellOff, Check, Loader2, Send, X } from "lucide-react";

import {
  sendNotification,
  subscribeUser,
  unsubscribeUser,
} from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { siteUrl } from "@/lib/nav-url";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/** Inlined at build time; undefined when .env has no VAPID public key. */
const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

/** Push support is a static per-page-load fact — the server renders the
 *  "not supported" card (getServerSnapshot), then the client swaps to the
 *  interactive card after hydration (no mismatch, no pre-paint script). */
function isPushSupported() {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    Boolean(VAPID_PUBLIC_KEY)
  );
}

function subscribeSupport(): () => void {
  // No events — support never changes during a page load. React re-reads the
  // client snapshot automatically after hydration.
  return () => {};
}

function getSupportSnapshot() {
  return isPushSupported();
}

function getSupportServerSnapshot() {
  return false;
}

type Notice =
  | { kind: "idle" }
  | { kind: "ok"; text: string }
  | { kind: "error"; text: string };

/**
 * Web Push notification manager (PWA demo): subscribe/unsubscribe via the
 * browser Push API + server actions, plus a "send test" sender. The service
 * worker (public/sw.js) shows the notification and opens the given URL on tap.
 */
export function PushNotifications({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const supported = useSyncExternalStore(
    subscribeSupport,
    getSupportSnapshot,
    getSupportServerSnapshot,
  );
  const [subscription, setSubscription] = useState<PushSubscription | null>(
    null,
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState<Notice>({ kind: "idle" });

  // Restore an existing subscription on mount. In production the service
  // worker is registered by PwaRegister; in dev it is registered on demand by
  // the enable button below — note that `serviceWorker.ready` then stays
  // pending until a registration exists (harmless: the enable button still
  // works, and the cleanup flag prevents any late setState).
  useEffect(() => {
    if (!supported) return;
    let cancelled = false;
    navigator.serviceWorker.ready
      .then((registration) => registration.pushManager.getSubscription())
      .then((sub) => {
        if (!cancelled) setSubscription(sub);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [supported]);

  async function getRegistration(): Promise<ServiceWorkerRegistration | null> {
    try {
      const existing = await navigator.serviceWorker.getRegistration("/sw.js");
      if (existing) return existing;
      return await navigator.serviceWorker.register("/sw.js", {
        scope: "/",
        updateViaCache: "none",
      });
    } catch {
      return null;
    }
  }

  async function enable() {
    setBusy(true);
    setNotice({ kind: "idle" });
    try {
      const registration = await getRegistration();
      if (!registration) throw new Error("no service worker");
      const sub = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY!),
      });
      const result = await subscribeUser(JSON.parse(JSON.stringify(sub)));
      if (!result.success) throw new Error(result.error);
      setSubscription(sub);
      setNotice({ kind: "ok", text: dict.push.subscribed });
    } catch {
      setNotice({ kind: "error", text: dict.push.errorEnable });
    } finally {
      setBusy(false);
    }
  }

  async function disable() {
    if (!subscription) return;
    setBusy(true);
    try {
      await subscription.unsubscribe();
      // The browser subscription is already gone — update the UI before the
      // server call so a failed action can't leave a stale "enabled" state.
      setSubscription(null);
      await unsubscribeUser(subscription.endpoint);
      setNotice({ kind: "idle" });
    } catch {
      setNotice({ kind: "error", text: dict.push.errorDisable });
    } finally {
      setBusy(false);
    }
  }

  async function sendTest() {
    if (!subscription) return;
    setBusy(true);
    setNotice({ kind: "idle" });
    try {
      const result = await sendNotification({
        title: dict.push.testTitle,
        body: message.trim() || dict.push.testBody,
        url: siteUrl("/news", lang),
      });
      if (!result.success || result.sent === 0) throw new Error(result.error);
      setMessage("");
      setNotice({ kind: "ok", text: dict.push.sent });
    } catch {
      setNotice({ kind: "error", text: dict.push.errorSend });
    } finally {
      setBusy(false);
    }
  }

  if (!supported) {
    return (
      <div
        role="region"
        aria-label={dict.push.pageTitle}
        className="rounded-2xl border border-border bg-card p-6 shadow-sm"
      >
        <div className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <BellOff className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="font-heading text-base font-semibold text-foreground">
              {dict.push.pageTitle}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {dict.push.notSupported}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label={dict.push.pageTitle}
      className="rounded-2xl border border-border bg-card p-6 shadow-sm"
    >
      <div className="flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Bell className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-heading text-base font-semibold text-foreground">
            {dict.push.pageTitle}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {dict.push.intro}
          </p>
        </div>
      </div>

      {/* Status + toggle */}
      <div className="mt-5 flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-sm">
          {subscription ? (
            <>
              <Check
                className="size-4 text-emerald-600 dark:text-emerald-400"
                aria-hidden
              />
              <span className="font-medium text-foreground">
                {dict.push.subscribed}
              </span>
            </>
          ) : (
            <span className="text-muted-foreground">
              {dict.push.notSubscribed}
            </span>
          )}
        </p>
        {subscription ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={disable}
            disabled={busy}
            className="min-h-9 w-full gap-2 sm:w-auto"
          >
            {busy ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <BellOff className="size-4" aria-hidden />
            )}
            {dict.push.disable}
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            onClick={enable}
            disabled={busy}
            className="min-h-9 w-full gap-2 sm:w-auto"
          >
            {busy ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Bell className="size-4" aria-hidden />
            )}
            {dict.push.enable}
          </Button>
        )}
      </div>

      {/* Test sender — only while subscribed */}
      {subscription && (
        <div className="mt-4 rounded-xl border border-border bg-muted/40 p-4">
          <label
            htmlFor="push-test-message"
            className="text-xs font-semibold text-foreground"
          >
            {dict.push.testLabel}
          </label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <Input
              id="push-test-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder={dict.push.testPlaceholder}
              className="h-10 flex-1"
              onKeyDown={(event) => {
                if (event.key === "Enter" && !busy) sendTest();
              }}
            />
            <Button
              type="button"
              size="sm"
              onClick={sendTest}
              disabled={busy}
              className="min-h-10 gap-2 sm:w-auto"
            >
              {busy ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <Send className="size-4" aria-hidden />
              )}
              {dict.push.sendTest}
            </Button>
          </div>
        </div>
      )}

      {/* Feedback */}
      {notice.kind === "ok" && (
        <p className="mt-4 flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
          <Check className="size-4" aria-hidden />
          {notice.text}
        </p>
      )}
      {notice.kind === "error" && (
        <p className="mt-4 flex items-center gap-1.5 text-sm font-medium text-destructive">
          <X className="size-4" aria-hidden />
          {notice.text}
        </p>
      )}

      <p className="mt-4 text-xs text-muted-foreground/80">
        {dict.push.demoNote}
      </p>
    </div>
  );
}
