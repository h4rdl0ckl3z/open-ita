/**
 * OpenITA — Shared utilities for domain service modules.
 *
 * Every service module imports from here to avoid duplicating the
 * `queryOr` helper, demo-mode flag, and common third-party imports.
 */

import { SITE_CONFIG } from "../config";

export const IS_DEMO_MODE = SITE_CONFIG.isDemoMode;

/**
 * Runs a DB-backed query, returning `fallback` when the database is
 * unreachable. `next build` performs static generation without a live
 * Postgres (e.g. `DATABASE_URL` is set in `.env` but the server is not
 * running), so a query that throws (ECONNREFUSED) must degrade to the same
 * empty result the no-`DATABASE_URL` path uses — instead of crashing the build.
 */
export async function queryOr<T>(run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await run();
  } catch (error) {
    console.error("[data-service] DB query failed — using fallback:", error);
    return fallback;
  }
}
