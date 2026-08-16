import { NextResponse } from "next/server";

/**
 * Shared helpers for the public ITA/OIT assessment endpoints
 * (`GET /api/ita` and `GET /api/ita/[code]`).
 *
 * - **CORS**: the assessment data is public disclosure, and external
 *   evaluation tools (ITAS aggregators, scripts) call these endpoints from
 *   other origins — allow any origin with GET + preflight support.
 * - **Cache-Control**: disclosure data changes rarely (admins publish per
 *   fiscal year), so a 1-hour `max-age` with `stale-while-revalidate` lets
 *   evaluators re-fetch repeatedly without hammering the database, while
 *   still picking up admin edits within the hour.
 */
export const ITA_CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export const ITA_CACHE_CONTROL =
  "public, max-age=3600, stale-while-revalidate=86400";

/** JSON response with the ITA CORS + cache headers applied. */
export function itaResponse(body: unknown, init?: { status?: number }) {
  return NextResponse.json(body, {
    status: init?.status ?? 200,
    headers: {
      ...ITA_CORS_HEADERS,
      "Cache-Control": ITA_CACHE_CONTROL,
    },
  });
}

/** OPTIONS preflight for cross-origin GET calls from external tools. */
export function itaOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      ...ITA_CORS_HEADERS,
      "Access-Control-Max-Age": "86400",
    },
  });
}

/**
 * Parse the optional `?year=` filter (Buddhist Era fiscal year, e.g. `2569`).
 * Returns the validated number, or `undefined` when absent. Callers must
 * treat the return of `null` as a 400 (invalid value).
 */
export function parseItaYear(
  raw: string | null,
): number | undefined | null {
  if (raw === null) return undefined;
  const value = Number(raw.trim());
  if (!Number.isInteger(value) || value < 1 || value > 9999) return null;
  return value;
}
