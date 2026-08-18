/**
 * OpenITA — e-Service Health Check Service
 *
 * Pings the `/health` endpoint of each microservice and caches the result.
 * Used by:
 * - Admin sidebar (status indicators next to each e-service)
 * - Admin dashboard (service health overview)
 * - Public e-services page (auto-disable unavailable services)
 *
 * Health checks run every 30 seconds in the background.
 * Services that fail 3 consecutive checks are marked as "down".
 */

import { MICROSERVICES, type Microservice, type MicroserviceSlug } from "./mservices";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ServiceHealthStatus = "healthy" | "degraded" | "down" | "unknown";

export interface ServiceHealth {
  slug: MicroserviceSlug;
  name: string;
  status: ServiceHealthStatus;
  /** Last successful check timestamp. */
  lastCheck: Date | null;
  /** Response time in ms of last check. */
  responseTimeMs: number | null;
  /** Consecutive failed checks. */
  consecutiveFailures: number;
  /** Error message if last check failed. */
  error?: string;
}

// ---------------------------------------------------------------------------
// In-memory cache
// ---------------------------------------------------------------------------

const healthCache = new Map<MicroserviceSlug, ServiceHealth>();
const CHECK_INTERVAL_MS = 30_000; // 30 seconds
const FAILURE_THRESHOLD = 3; // Mark as "down" after N failures
let checkTimer: ReturnType<typeof setInterval> | null = null;

// ---------------------------------------------------------------------------
// Core: check one service
// ---------------------------------------------------------------------------

async function checkService(service: Microservice): Promise<ServiceHealth> {
  const baseUrl = process.env[service.envVar] || service.defaultBaseUrl;
  const url = `${baseUrl}/health`;

  const existing = healthCache.get(service.slug);
  const consecutiveFailures = existing?.consecutiveFailures ?? 0;

  try {
    const start = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000); // 5s timeout

    const response = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "OpenITA-HealthCheck/1.0" },
    });

    clearTimeout(timeout);
    const responseTimeMs = Date.now() - start;

    if (response.ok) {
      const health: ServiceHealth = {
        slug: service.slug,
        name: service.name.th,
        status: "healthy",
        lastCheck: new Date(),
        responseTimeMs,
        consecutiveFailures: 0,
      };
      healthCache.set(service.slug, health);
      return health;
    }

    // HTTP error (e.g. 500, 503)
    const health: ServiceHealth = {
      slug: service.slug,
      name: service.name.th,
      status: "degraded",
      lastCheck: new Date(),
      responseTimeMs,
      consecutiveFailures: consecutiveFailures + 1,
      error: `HTTP ${response.status}`,
    };

    if (health.consecutiveFailures >= FAILURE_THRESHOLD) {
      health.status = "down";
    }

    healthCache.set(service.slug, health);
    return health;
  } catch (err) {
    const health: ServiceHealth = {
      slug: service.slug,
      name: service.name.th,
      status: consecutiveFailures + 1 >= FAILURE_THRESHOLD ? "down" : "degraded",
      lastCheck: new Date(),
      responseTimeMs: null,
      consecutiveFailures: consecutiveFailures + 1,
      error: err instanceof Error ? err.message : "Connection failed",
    };

    healthCache.set(service.slug, health);
    return health;
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Check health of a single microservice.
 */
export async function checkServiceHealth(
  slug: MicroserviceSlug,
): Promise<ServiceHealth> {
  const service = MICROSERVICES.find((m) => m.slug === slug);
  if (!service) {
    return {
      slug,
      name: slug,
      status: "unknown",
      lastCheck: null,
      responseTimeMs: null,
      consecutiveFailures: 0,
      error: `Unknown service: ${slug}`,
    };
  }
  return checkService(service);
}

/**
 * Check health of all microservices (parallel).
 */
export async function checkAllServicesHealth(): Promise<ServiceHealth[]> {
  return Promise.all(MICROSERVICES.map(checkService));
}

/**
 * Get cached health status (no network call).
 * Returns "unknown" for services never checked.
 */
export function getCachedHealth(slug: MicroserviceSlug): ServiceHealth {
  return (
    healthCache.get(slug) ?? {
      slug,
      name: slug,
      status: "unknown",
      lastCheck: null,
      responseTimeMs: null,
      consecutiveFailures: 0,
    }
  );
}

/**
 * Get all cached health statuses.
 */
export function getAllCachedHealth(): ServiceHealth[] {
  return MICROSERVICES.map((m) => getCachedHealth(m.slug));
}

/**
 * Check if a specific service is available (healthy or degraded).
 */
export function isServiceAvailable(slug: MicroserviceSlug): boolean {
  const health = getCachedHealth(slug);
  return health.status === "healthy" || health.status === "degraded";
}

/**
 * Start periodic background health checks.
 * Safe to call multiple times — only one timer runs.
 */
export function startHealthChecks(): void {
  if (checkTimer) return;

  // Run immediately on start
  checkAllServicesHealth().catch(() => {});

  checkTimer = setInterval(() => {
    checkAllServicesHealth().catch(() => {});
  }, CHECK_INTERVAL_MS);
}

/**
 * Stop periodic health checks.
 */
export function stopHealthChecks(): void {
  if (checkTimer) {
    clearInterval(checkTimer);
    checkTimer = null;
  }
}
