/**
 * OpenITA — e-Service Health Status API
 *
 * GET /api/eservice-health
 *
 * Returns the cached health status of all 4 microservices.
 * Used by:
 * - Admin sidebar (green/red dots next to e-service links)
 * - Admin dashboard (health overview widget)
 * - Public e-services page (auto-disable unavailable services)
 *
 * Query params:
 *   ?refresh=true  — force a fresh health check (bypasses cache)
 */

import { NextRequest, NextResponse } from "next/server";
import {
  checkAllServicesHealth,
  getAllCachedHealth,
} from "@/lib/eservice-health";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const refresh = request.nextUrl.searchParams.get("refresh") === "true";

  const health = refresh
    ? await checkAllServicesHealth()
    : getAllCachedHealth();

  return NextResponse.json({
    services: health,
    checkedAt: new Date().toISOString(),
  });
}
