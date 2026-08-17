"use client";

import { useEffect } from "react";

/**
 * Registers the PWA service worker (public/sw.js) once the app has hydrated.
 * Production-only: development keeps hot-reload caching simple, and service
 * workers require a secure context (localhost qualifies). Renders nothing —
 * registration is progressive enhancement.
 */
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator) || !window.isSecureContext) return;

    // updateViaCache: none — paired with the no-cache headers on /sw.js so
    // updated service workers propagate immediately on every OS.
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch(() => {
        // Fail silently — the site works fine without a service worker.
      });
  }, []);

  return null;
}
