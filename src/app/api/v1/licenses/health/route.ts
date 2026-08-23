/**
 * OpenITA — e-Licensing health check endpoint.
 *
 * Lightweight probe used by the health-check service (eservice-health.ts)
 * and the admin sidebar dots. Requires no authentication.
 */

import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { getDb } = await import("@/db");
    const { licenseApplications } = await import("@/db/schema/eservices");
    const db = getDb();
    await db
      .select({ id: licenseApplications.id })
      .from(licenseApplications)
      .limit(1);

    return NextResponse.json({ status: "healthy", service: "e-Licensing" });
  } catch (err) {
    return NextResponse.json(
      {
        status: "degraded",
        service: "e-Licensing",
        error: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 503 },
    );
  }
}
