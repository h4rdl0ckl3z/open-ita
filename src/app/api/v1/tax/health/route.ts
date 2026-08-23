/**
 * OpenITA — e-Tax health check endpoint.
 *
 * Lightweight probe used by the health-check service (eservice-health.ts)
 * and the admin sidebar dots. Requires no authentication.
 */

import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Quick DB connectivity check via a lightweight query
    const { getDb } = await import("@/db");
    const { taxAssessments } = await import("@/db/schema/eservices");
    const db = getDb();
    await db.select({ id: taxAssessments.id }).from(taxAssessments).limit(1);

    return NextResponse.json({ status: "healthy", service: "e-Tax" });
  } catch (err) {
    return NextResponse.json(
      {
        status: "degraded",
        service: "e-Tax",
        error: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 503 },
    );
  }
}
