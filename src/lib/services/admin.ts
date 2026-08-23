/**
 * OpenITA — Admin service (dashboard stats + audit logs).
 *
 * Extracted from `data-service.ts` — provides aggregate stats for the admin
 * dashboard and paginated/filterable audit-log queries. DB-only.
 */

import type { SysAuditLogRow } from "@/db/schema/approval";
import type { AnyPgTable } from "drizzle-orm/pg-core";
import { queryOr } from "./_shared";

/* --------------------------------------------------------------------------
   Types
   -------------------------------------------------------------------------- */

/** Content counts for the admin dashboard. */
export interface AdminDashboardStats {
  pages: number;
  eservices: number;
  eservicesInactive: number;
  itaTopics: number;
  itaYears: number;
  itaPublished: number;
  itaPreparing: number;
  itaPending: number;
  itaAvgScore: number | null;
  themeSettings: number;
  themeSettingsActive: number;
  approvalDocuments: number;
  approvalPending: number;
  recentAudits: Array<{
    id: number;
    module: string;
    action: string;
    actorUserId: string;
    createdAt: Date;
  }>;
}

/** Filters for the admin audit-log page (URL search params). */
export interface AuditLogFilters {
  module?: string;
  action?: string;
  query?: string;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
}

/** One page of `sys_audit_logs` + filter options. */
export interface AuditLogPage {
  rows: SysAuditLogRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  modules: string[];
  actions: string[];
}

/* --------------------------------------------------------------------------
   Public API — Admin Dashboard
   -------------------------------------------------------------------------- */

/**
 * Aggregate stats for the admin dashboard landing page. DB-only;
 * returns zeroed values when `DATABASE_URL` is absent.
 */
export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const empty: AdminDashboardStats = {
    pages: 0,
    eservices: 0,
    eservicesInactive: 0,
    itaTopics: 0,
    itaYears: 0,
    itaPublished: 0,
    itaPreparing: 0,
    itaPending: 0,
    itaAvgScore: null,
    themeSettings: 0,
    themeSettingsActive: 0,
    approvalDocuments: 0,
    approvalPending: 0,
    recentAudits: [],
  };
  if (!process.env.DATABASE_URL) return empty;

  const [{ pages, eServices, ita, itaYear, themeSettings, approvalDocuments, sysAuditLogs }, { getDb }, { sql }] =
    await Promise.all([
      import("@/db/schema"),
      import("@/db"),
      import("drizzle-orm"),
    ]);
  const db = getDb();

  const count = (table: AnyPgTable) =>
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(table)
      .then((r) => r[0]?.n ?? 0);

  const [pagesCount, eservicesCount, itaTopicsCount, itaYearsCount, themeCount, approvalCount] =
    await Promise.all([
      count(pages),
      count(eServices),
      count(ita),
      count(itaYear),
      count(themeSettings),
      count(approvalDocuments),
    ]);

  const [statusRows, avgRow, activeThemeRow, inactiveEservices, pendingApprovals, auditRows] =
    await Promise.all([
      db
        .select({ status: itaYear.status, n: sql<number>`count(*)::int` })
        .from(itaYear)
        .groupBy(itaYear.status),
      db
        .select({ avg: sql<number | null>`avg(score)::numeric(6,1)` })
        .from(itaYear)
        .then((r) => r[0] ?? null),
      db
        .select({ n: sql<number>`count(*)::int` })
        .from(themeSettings)
        .where(sql`${themeSettings.isActive} = true`)
        .then((r) => r[0]?.n ?? 0),
      db
        .select({ n: sql<number>`count(*)::int` })
        .from(eServices)
        .where(sql`${eServices.isActive} = false`)
        .then((r) => r[0]?.n ?? 0),
      db
        .select({ n: sql<number>`count(*)::int` })
        .from(approvalDocuments)
        .where(sql`${approvalDocuments.status} <> 'completed'`)
        .then((r) => r[0]?.n ?? 0),
      db
        .select({
          id: sysAuditLogs.id,
          module: sysAuditLogs.module,
          action: sysAuditLogs.action,
          actorUserId: sysAuditLogs.actorUserId,
          createdAt: sysAuditLogs.createdAt,
        })
        .from(sysAuditLogs)
        .orderBy(sql`${sysAuditLogs.createdAt} desc`)
        .limit(8),
    ]);

  const statusMap: Record<string, number> = {};
  for (const row of statusRows) {
    if (row.status) statusMap[row.status] = row.n;
  }

  return {
    pages: pagesCount,
    eservices: eservicesCount,
    eservicesInactive: inactiveEservices,
    itaTopics: itaTopicsCount,
    itaYears: itaYearsCount,
    itaPublished: statusMap["published"] ?? 0,
    itaPreparing: statusMap["preparing"] ?? 0,
    itaPending: statusMap["pending"] ?? 0,
    itaAvgScore: avgRow?.avg ?? null,
    themeSettings: themeCount,
    themeSettingsActive: activeThemeRow,
    approvalDocuments: approvalCount,
    approvalPending: pendingApprovals,
    recentAudits: auditRows,
  };
}

/* --------------------------------------------------------------------------
   Public API — Audit Logs
   -------------------------------------------------------------------------- */

/**
 * Paginated, filterable `sys_audit_logs` for `/admin/audit-logs`. DB-only.
 */
export async function getAuditLogs(
  filters: AuditLogFilters = {},
): Promise<AuditLogPage> {
  const empty: AuditLogPage = {
    rows: [],
    total: 0,
    page: 1,
    pageSize: 25,
    totalPages: 0,
    modules: [],
    actions: [],
  };
  if (!process.env.DATABASE_URL) return empty;

  const [{ sysAuditLogs }, { getDb }, { and, count, desc, eq, gte, lte, sql }] =
    await Promise.all([
      import("@/db/schema/approval"),
      import("@/db"),
      import("drizzle-orm"),
    ]);
  const db = getDb();
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, filters.pageSize ?? 25));

  const conditions = [];
  if (filters.module) {
    conditions.push(eq(sysAuditLogs.module, filters.module));
  }
  if (filters.action) {
    conditions.push(eq(sysAuditLogs.action, filters.action));
  }
  if (filters.query) {
    const pattern = `%${filters.query}%`;
    conditions.push(
      sql`(${sysAuditLogs.actorUserId} ilike ${pattern} or ${sysAuditLogs.entityId} ilike ${pattern})`,
    );
  }
  if (filters.from) {
    conditions.push(
      gte(sysAuditLogs.createdAt, new Date(`${filters.from}T00:00:00`)),
    );
  }
  if (filters.to) {
    conditions.push(
      lte(sysAuditLogs.createdAt, new Date(`${filters.to}T23:59:59.999`)),
    );
  }
  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [totalRow, rows, distinct] = await Promise.all([
    db.select({ total: count() }).from(sysAuditLogs).where(where),
    db
      .select()
      .from(sysAuditLogs)
      .where(where)
      .orderBy(desc(sysAuditLogs.createdAt), desc(sysAuditLogs.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db
      .selectDistinct({
        module: sysAuditLogs.module,
        action: sysAuditLogs.action,
      })
      .from(sysAuditLogs),
  ]);
  const total = totalRow[0]?.total ?? 0;
  return {
    rows,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    modules: [...new Set(distinct.map((d) => d.module))].sort(),
    actions: [...new Set(distinct.map((d) => d.action))].sort(),
  };
}

/**
 * Every `sys_audit_logs` row matching the filters, newest first — the
 * unpaginated view used by CSV export and printable PDF report. Capped at 50k rows.
 */
export async function getAuditLogsExport(
  filters: Omit<AuditLogFilters, "page" | "pageSize"> = {},
): Promise<SysAuditLogRow[]> {
  if (!process.env.DATABASE_URL) return [];

  const [{ sysAuditLogs }, { getDb }, { and, desc, eq, gte, lte, sql }] =
    await Promise.all([
      import("@/db/schema/approval"),
      import("@/db"),
      import("drizzle-orm"),
    ]);
  const db = getDb();

  const conditions = [];
  if (filters.module) {
    conditions.push(eq(sysAuditLogs.module, filters.module));
  }
  if (filters.action) {
    conditions.push(eq(sysAuditLogs.action, filters.action));
  }
  if (filters.query) {
    const pattern = `%${filters.query}%`;
    conditions.push(
      sql`(${sysAuditLogs.actorUserId} ilike ${pattern} or ${sysAuditLogs.entityId} ilike ${pattern})`,
    );
  }
  if (filters.from) {
    conditions.push(
      gte(sysAuditLogs.createdAt, new Date(`${filters.from}T00:00:00`)),
    );
  }
  if (filters.to) {
    conditions.push(
      lte(sysAuditLogs.createdAt, new Date(`${filters.to}T23:59:59.999`)),
    );
  }
  const where = conditions.length > 0 ? and(...conditions) : undefined;

  return db
    .select()
    .from(sysAuditLogs)
    .where(where)
    .orderBy(desc(sysAuditLogs.createdAt), desc(sysAuditLogs.id))
    .limit(50000);
}
