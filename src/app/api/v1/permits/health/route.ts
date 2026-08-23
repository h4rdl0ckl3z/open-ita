/**
 * OpenITA — e-Building health check endpoint.
 *
 * Lightweight probe used by the health-check service (eservice-health.ts)
 * and the admin sidebar dots. Requires no authentication.
 */

import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { getDb } = await import("@/db");
    const { buildingPermits } = await import("@/db/schema/eservices");
    const db = getDb();
    await db.select({ id: buildingPermits.id }).from(buildingPermits).limit(1);

    return NextResponse.json({ status: "healthy", service: "e-Building" });
  } catch (err) {
    return NextResponse.json(
      {
        status: "degraded",
        service: "e-Building",
        error: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 503 },
    );
  }
}
