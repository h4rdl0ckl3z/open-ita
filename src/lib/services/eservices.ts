/**
 * OpenITA — e-Services service (linked external services).
 *
 * Extracted from `data-service.ts` — provides public getters for e-services
 * with DB-first + demo-mock fallback.
 */

import { mockEServices } from "@/data/mock-eservices";
import type { EService, EServiceCategory } from "@/types/open-ita";
import type { EServiceRow } from "@/db/schema/content";
import { IS_DEMO_MODE, queryOr } from "./_shared";

/* --------------------------------------------------------------------------
   DB query helpers
   -------------------------------------------------------------------------- */

/** Map an `e_services` row onto the public `EService` domain shape. */
function mapEServiceRow(row: EServiceRow): EService {
  return {
    id: row.id,
    slug: row.slug,
    code: row.code ?? undefined,
    icon: row.icon ?? undefined,
    serviceUrl: row.serviceUrl,
    manualUrl: row.manualUrl ?? undefined,
    manualDetail: row.manualDetail ?? undefined,
    isActive: row.isActive,
    sortOrder: row.sortOrder,
    title: row.title,
    shortDesc: row.shortDesc,
    description: row.description,
    category: row.category,
    status: row.status,
    audience: row.audience,
    fees: row.fees,
    processingTime: row.processingTime,
    prerequisites: row.prerequisites,
    steps: row.steps,
    documents: row.documents,
    thaId: row.thaId,
  };
}

async function queryEServices(): Promise<EService[]> {
  const [{ eServices }, { getDb }, { asc }] = await Promise.all([
    import("@/db/schema/content"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const rows = await db
    .select()
    .from(eServices)
    .orderBy(asc(eServices.sortOrder), asc(eServices.id));
  return rows.filter((row) => row.isActive).map(mapEServiceRow);
}

/* --------------------------------------------------------------------------
   Public API
   -------------------------------------------------------------------------- */

export async function getEServices(): Promise<EService[]> {
  if (process.env.DATABASE_URL) {
    const rows = await queryOr(() => queryEServices(), []);
    if (rows.length > 0) return rows;
  }
  if (IS_DEMO_MODE) return mockEServices;
  return [];
}

export async function getEServiceBySlug(
  slug: string,
): Promise<EService | undefined> {
  const services = await getEServices();
  return services.find((service) => service.slug === slug);
}

/** Other services in the same category (for the detail page). */
export async function getRelatedEServices(
  service: EService,
  limit = 3,
): Promise<EService[]> {
  const services = await getEServices();
  return services
    .filter((candidate) => candidate.category === service.category && candidate.id !== service.id)
    .slice(0, limit);
}

export async function getEServiceCategoryCounts(): Promise<
  Record<EServiceCategory, number>
> {
  const services = await getEServices();
  return services.reduce<Record<EServiceCategory, number>>(
    (counts, service) => {
      counts[service.category] += 1;
      return counts;
    },
    { citizen: 0, business: 0, tracking: 0 },
  );
}

/* --------------------------------------------------------------------------
   Admin-only (includes inactive rows)
   -------------------------------------------------------------------------- */

/** All e-services for the admin editor — including inactive rows. DB-only. */
export async function getEServicesForAdmin(): Promise<EService[]> {
  if (!process.env.DATABASE_URL) return [];

  const [{ eServices }, { getDb }, { asc }] = await Promise.all([
    import("@/db/schema/content"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const rows = await queryOr(
    () =>
      db
        .select()
        .from(eServices)
        .orderBy(asc(eServices.sortOrder), asc(eServices.id)),
    [],
  );
  return rows.map(mapEServiceRow);
}

/** One e-service by slug for the admin editor (inactive rows included). */
export async function getEServiceBySlugForAdmin(
  slug: string,
): Promise<EService | undefined> {
  if (!process.env.DATABASE_URL) return undefined;

  const [{ eServices }, { getDb }, { eq }] = await Promise.all([
    import("@/db/schema/content"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const [row] = await db
    .select()
    .from(eServices)
    .where(eq(eServices.slug, slug))
    .limit(1);
  return row ? mapEServiceRow(row) : undefined;
}

/* --------------------------------------------------------------------------
   Usage stats (ITA/OIT §3.4)
   -------------------------------------------------------------------------- */

export type EServiceUsageStatRow = {
  serviceId: string;
  year: number;
  month: number;
  clickCount: number;
  manualCount: number;
};

export type EServiceUsageStats = {
  services: EService[];
  rows: EServiceUsageStatRow[];
  years: number[];
};

/** E-service usage statistics — per-service monthly counters. DB-only. */
export async function getEServiceUsageStats(): Promise<EServiceUsageStats> {
  if (!process.env.DATABASE_URL) return { services: [], rows: [], years: [] };

  const [{ eServices, eServiceStats }, { getDb }, { asc, desc }] = await Promise.all([
    import("@/db/schema/content"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const [services, rows] = await Promise.all([
    db
      .select()
      .from(eServices)
      .orderBy(asc(eServices.sortOrder), asc(eServices.id)),
    db
      .select()
      .from(eServiceStats)
      .orderBy(desc(eServiceStats.year), asc(eServiceStats.month)),
  ]);

  const currentYear = new Date().getFullYear();
  const years = [
    ...new Set([currentYear, ...rows.map((row) => row.year)]),
  ].sort((a, b) => b - a);

  return {
    services: services.map(mapEServiceRow),
    rows: rows.map((row) => ({
      serviceId: row.serviceId,
      year: row.year,
      month: row.month,
      clickCount: row.clickCount,
      manualCount: row.manualCount,
    })),
    years,
  };
}
