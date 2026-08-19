/**
 * OpenITA — e-Service Health Check Service (built-in).
 *
 * Since all e-services are now built into the portal, this module checks
 * the portal's own API routes to verify each service is responding.
 *
 * Health checks run every 30 seconds in the background.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ServiceHealthStatus = "healthy" | "degraded" | "down" | "unknown";

export interface ServiceHealth {
  slug: string;
  name: string;
  status: ServiceHealthStatus;
  lastCheck: Date | null;
  responseTimeMs: number | null;
  consecutiveFailures: number;
  error?: string;
}

// ---------------------------------------------------------------------------
// In-memory cache
// ---------------------------------------------------------------------------

const healthCache = new Map<string, ServiceHealth>();
const CHECK_INTERVAL_MS = 30_000;
const FAILURE_THRESHOLD = 3;
let checkTimer: ReturnType<typeof setInterval> | null = null;

// ---------------------------------------------------------------------------
// Service definitions — built-in API routes
// ---------------------------------------------------------------------------

const SERVICES = [
  { slug: "tax", name: "e-Tax", apiPath: "/api/v1/tax/assessments" },
  { slug: "permits", name: "e-Building", apiPath: "/api/v1/permits" },
  { slug: "licenses", name: "e-Licensing", apiPath: "/api/v1/licenses" },
  { slug: "certificates", name: "e-Certificate", apiPath: "/api/v1/certificates" },
  { slug: "chat", name: "e-Chat", apiPath: "/api/chat/events" },
];

// ---------------------------------------------------------------------------
// Core: check one service
// ---------------------------------------------------------------------------

async function checkService(svc: { slug: string; name: string; apiPath: string }): Promise<ServiceHealth> {
  const baseUrl = process.env.PORTAL_URL || "http://localhost:3000";
  const url = `${baseUrl}${svc.apiPath}`;

  const existing = healthCache.get(svc.slug);
  const consecutiveFailures = existing?.consecutiveFailures ?? 0;

  try {
    const start = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "OpenITA-HealthCheck/1.0" },
    });

    clearTimeout(timeout);
    const responseTimeMs = Date.now() - start;

    if (response.ok) {
      const health: ServiceHealth = {
        slug: svc.slug,
        name: svc.name,
        status: "healthy",
        lastCheck: new Date(),
        responseTimeMs,
        consecutiveFailures: 0,
      };
      healthCache.set(svc.slug, health);
      return health;
    }

    const health: ServiceHealth = {
      slug: svc.slug,
      name: svc.name,
      status: "degraded",
      lastCheck: new Date(),
      responseTimeMs,
      consecutiveFailures: consecutiveFailures + 1,
      error: `HTTP ${response.status}`,
    };
    if (health.consecutiveFailures >= FAILURE_THRESHOLD) health.status = "down";
    healthCache.set(svc.slug, health);
    return health;
  } catch (err) {
    const health: ServiceHealth = {
      slug: svc.slug,
      name: svc.name,
      status: consecutiveFailures + 1 >= FAILURE_THRESHOLD ? "down" : "degraded",
      lastCheck: new Date(),
      responseTimeMs: null,
      consecutiveFailures: consecutiveFailures + 1,
      error: err instanceof Error ? err.message : "Connection failed",
    };
    healthCache.set(svc.slug, health);
    return health;
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export async function checkAllServicesHealth(): Promise<ServiceHealth[]> {
  return Promise.all(SERVICES.map(checkService));
}

export function getAllCachedHealth(): ServiceHealth[] {
  return SERVICES.map((s) => {
    const cached = healthCache.get(s.slug);
    return (
      cached ?? {
        slug: s.slug,
        name: s.name,
        status: "unknown" as ServiceHealthStatus,
        lastCheck: null,
        responseTimeMs: null,
        consecutiveFailures: 0,
      }
    );
  });
}

export function isServiceAvailable(slug: string): boolean {
  const health = healthCache.get(slug);
  return health?.status === "healthy" || health?.status === "degraded";
}

export function startHealthChecks(): void {
  if (checkTimer) return;
  checkAllServicesHealth().catch(() => {});
  checkTimer = setInterval(() => {
    checkAllServicesHealth().catch(() => {});
  }, CHECK_INTERVAL_MS);
}

export function stopHealthChecks(): void {
  if (checkTimer) {
    clearInterval(checkTimer);
    checkTimer = null;
  }
}
