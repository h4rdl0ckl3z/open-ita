"use client";

/**
 * E-service usage tracking helper (ITA/OIT §3.4).
 *
 * Fires a fire-and-forget `POST /api/eservices/<slug>/track` when a visitor
 * opens the real e-service ("เข้าสู่ระบบ") or its manual (คู่มือ) — the two
 * O28 links. The server keeps one `e_service_stats` row per service per
 * calendar month, which the admin report (`/admin/eservices/statistics`)
 * rolls up monthly/quarterly — **separate from website visit statistics**
 * (the ITA caution forbids substituting web-visit stats).
 *
 * Kept tiny on purpose: `navigator.sendBeacon` (no response to await, safe
 * on page unload) with a `fetch(keepalive)` fallback, and a short
 * per-slug+kind dedupe so double-clicks / re-renders don't inflate counts.
 */

/** Last-tracked key + timestamp — dedupes rapid double-clicks. */
const lastSent = new Map<string, number>();
const DEDUPE_MS = 1500;

export type EServiceTrackKind = "service" | "manual";

export function trackEServiceUse(slug: string, kind: EServiceTrackKind): void {
  if (typeof window === "undefined") return;
  const key = `${slug}:${kind}`;
  const now = Date.now();
  const last = lastSent.get(key) ?? 0;
  if (now - last < DEDUPE_MS) return;
  lastSent.set(key, now);

  const body = JSON.stringify({});
  const url = `/api/eservices/${encodeURIComponent(slug)}/track?kind=${kind}`;

  // sendBeacon is a POST with a Blob body and no response handling — the
  // exact fit for a click counter.
  try {
    if (typeof navigator !== "undefined" && "sendBeacon" in navigator) {
      const ok = navigator.sendBeacon(
        url,
        new Blob([body], { type: "application/json" }),
      );
      if (ok) return;
    }
  } catch {
    // Fall through to fetch.
  }
  fetch(url, {
    method: "POST",
    body,
    headers: { "Content-Type": "application/json" },
    keepalive: true,
  }).catch(() => {
    // Best-effort counter — a failed ping must never break the click.
  });
}
