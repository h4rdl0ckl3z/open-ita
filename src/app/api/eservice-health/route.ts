/**
 * OpenITA — e-Service health check API route.
 *
 * GET /api/eservice-health          → returns cached health status
 * GET /api/eservice-health?refresh  → forces a fresh check of all services
 *
 * Consumed by:
 *   - admin sidebar (HealthDot indicators, polls every 30 s)
 *   - /admin/health HealthDashboard (polls every 15 s)
 */
import { NextResponse } from "next/server";

import {
  checkAllServicesHealth,
  getAllCachedHealth,
} from "@/lib/eservice-health";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const refresh = searchParams.get("refresh") === "true";

  const services = refresh
    ? await checkAllServicesHealth()
    : getAllCachedHealth();

  return NextResponse.json({
    services,
    checkedAt: new Date().toISOString(),
  });
}
