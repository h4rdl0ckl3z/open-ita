import { NextResponse } from "next/server";

import { getItaAssessmentIndex } from "@/lib/data-service";

export const runtime = "nodejs";

/**
 * `GET /api/ita` — ITA / OIT assessment index (refactorCode/schema.md §3).
 *
 * Returns every indicator code (O1–O41) with its title and the latest-year
 * progress columns (`group` / `status` / `score`) — a lightweight manifest
 * for the ITA/OIT evaluator to discover the 41 assessment targets before
 * fetching the full payload from `GET /api/ita/[code]`. Public read-only.
 */
export async function GET() {
  try {
    const index = await getItaAssessmentIndex();
    return NextResponse.json({ indicators: index });
  } catch (error) {
    console.error("GET /api/ita error:", error);
    return NextResponse.json(
      { error: "Failed to fetch ITA assessment index" },
      { status: 500 },
    );
  }
}
