/**
 * OpenITA — e-Certificate health check endpoint.
 *
 * Lightweight probe used by the health-check service (eservice-health.ts)
 * and the admin sidebar dots. Requires no authentication.
 */

import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { getDb } = await import("@/db");
    const { certificateRequests } = await import("@/db/schema/eservices");
    const db = getDb();
    await db
      .select({ id: certificateRequests.id })
      .from(certificateRequests)
      .limit(1);

    return NextResponse.json({ status: "healthy", service: "e-Certificate" });
  } catch (err) {
    return NextResponse.json(
      {
        status: "degraded",
        service: "e-Certificate",
        error: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 503 },
    );
  }
}
