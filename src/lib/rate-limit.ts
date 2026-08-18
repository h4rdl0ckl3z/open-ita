/**
 * OpenITA — In-memory sliding-window rate limiter.
 *
 * Protects public e-service endpoints (submission, tracking lookups, usage
 * counters) from brute-force and abuse. The limiter is per-process (no Redis
 * dependency) and keys on IP address by default — suitable for a single-instance
 * Next.js deployment behind a reverse proxy that sets `X-Forwarded-For`.
 *
 * The window is a simple sliding counter: each key stores a sorted array of
 * timestamps. On every check, expired entries are pruned and the count is
 * compared against the limit. When the limit is exceeded, the caller receives
 * a `retryAfterMs` value for the `Retry-After` header.
 *
 * Usage:
 * ```ts
 * import { rateLimit } from "@/lib/rate-limit";
 *
 * const result = rateLimit("submit:192.168.1.1", { windowMs: 60_000, max: 5 });
 * if (!result.ok) {
 *   return NextResponse.json(
 *     { ok: false, error: "Too many requests" },
 *     { status: 429, headers: { "Retry-After": String(Math.ceil(result.retryAfterMs / 1000)) } },
 *   );
 * }
 * ```
 */

interface WindowEntry {
  timestamp: number;
}

interface RateLimitResult {
  ok: boolean;
  /** Current count within the window (including this request). */
  count: number;
  /** Maximum allowed requests per window. */
  limit: number;
  /** Milliseconds until the oldest entry expires (0 when under limit). */
  retryAfterMs: number;
}

interface RateLimitOptions {
  /** Window duration in milliseconds. Default: 60 000 (1 minute). */
  windowMs?: number;
  /** Maximum requests per window. Default: 30. */
  max?: number;
}

/** Cleanup threshold: prune entries older than this on every check. */
const CLEANUP_THRESHOLD_MS = 5 * 60_000; // 5 minutes

/** Global store — one Map per process. */
const store = new Map<string, WindowEntry[]>();

/** Periodic cleanup to prevent unbounded memory growth. */
let lastCleanup = Date.now();
function maybeCleanup() {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_THRESHOLD_MS) return;
  lastCleanup = now;
  const cutoff = now - CLEANUP_THRESHOLD_MS;
  for (const [key, entries] of store) {
    const filtered = entries.filter((e) => e.timestamp > cutoff);
    if (filtered.length === 0) {
      store.delete(key);
    } else {
      store.set(key, filtered);
    }
  }
}

/**
 * Check (and record) a request against the sliding-window rate limit.
 *
 * @param key   Unique identifier for the rate-limit bucket (e.g. IP, user id).
 * @param opts  Window duration and max requests.
 * @returns     `ok: true` when under the limit; `ok: false` with `retryAfterMs` when exceeded.
 */
export function rateLimit(
  key: string,
  opts?: RateLimitOptions,
): RateLimitResult {
  maybeCleanup();

  const windowMs = opts?.windowMs ?? 60_000;
  const max = opts?.max ?? 30;
  const now = Date.now();
  const cutoff = now - windowMs;

  let entries = store.get(key);
  if (!entries) {
    entries = [];
    store.set(key, entries);
  }

  // Prune expired entries.
  const firstValid = entries.findIndex((e) => e.timestamp > cutoff);
  if (firstValid > 0) {
    entries = entries.slice(firstValid);
    store.set(key, entries);
  } else if (firstValid === -1) {
    entries = [];
    store.set(key, entries);
  }

  const count = entries.length;
  if (count >= max) {
    // The oldest entry inside the window — how long until it expires?
    const oldest = entries[0]?.timestamp ?? now;
    const retryAfterMs = oldest + windowMs - now;
    return { ok: false, count, limit: max, retryAfterMs: Math.max(retryAfterMs, 1000) };
  }

  // Record this request.
  entries.push({ timestamp: now });
  return { ok: true, count: count + 1, limit: max, retryAfterMs: 0 };
}

/**
 * Extract the client IP from a Request object, respecting common proxy headers.
 * Falls back to "unknown" when no header is present.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    // X-Forwarded-For can be "client, proxy1, proxy2" — take the first.
    return forwarded.split(",")[0]?.trim() ?? "unknown";
  }
  // Next.js edge/Node doesn't expose remoteAddress on Request; the real IP
  // is in the underlying socket. We rely on the proxy header in production.
  return "unknown";
}

/**
 * Create a scoped rate limiter that prefixes all keys with a namespace.
 * Useful for different endpoints sharing the same IP space.
 *
 * Example:
 * ```ts
 * const submitLimiter = scopedRateLimit("eservice:submit");
 * const result = submitLimiter(getClientIp(request), { windowMs: 60_000, max: 5 });
 * ```
 */
export function scopedRateLimit(namespace: string) {
  return (key: string, opts?: RateLimitOptions): RateLimitResult => {
    return rateLimit(`${namespace}:${key}`, opts);
  };
}
