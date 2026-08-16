import { NextResponse } from "next/server";

import { getItaAssessmentByCode } from "@/lib/data-service";

export const runtime = "nodejs";

/**
 * `GET /api/ita/[code]` — the ITA / OIT assessment endpoint
 * (refactorCode/schema.md §3, readme.md §2 "OIT / ITA Assessment Engine").
 *
 * Returns the JSON assessment payload for one indicator code (`o1` … `o41`,
 * case-insensitive — normalized to the canonical O-code): the topic row plus
 * every disclosure `ita_year` record with its `ita_documents` attachments,
 * including the stored progress columns (`group` / `status` / `score`).
 *
 * - `200` — the payload (`{ itaCode, title, years: [{ year, title,
 *   documentType, documentUrl, fileKey, group, status, score, documents }] }`)
 * - `404` — unknown / malformed code (e.g. `/api/ita/xyz` or `/api/ita/042`)
 * - `500` — database failure
 *
 * Public read-only endpoint (assessment data is public information — the
 * same disclosure the public portal renders, in machine-readable JSON).
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  try {
    const { code } = await params;
    // Assessment codes are the 41 ITA indicators O1–O41 (the API contract is
    // /api/ita/o1..o41); anything else is not an assessment target.
    if (!/^o?\d{1,2}$/i.test(code)) {
      return NextResponse.json(
        { error: "Invalid ITA code — expected O1–O41" },
        { status: 404 },
      );
    }
    const normalized = code.replace(/^o/i, "").toUpperCase();
    const number = Number(normalized);
    if (!Number.isInteger(number) || number < 1 || number > 41) {
      return NextResponse.json(
        { error: "Invalid ITA code — expected O1–O41" },
        { status: 404 },
      );
    }

    const assessment = await getItaAssessmentByCode(`O${number}`);
    if (!assessment) {
      return NextResponse.json(
        { error: `ITA indicator O${number} not found` },
        { status: 404 },
      );
    }
    return NextResponse.json(assessment);
  } catch (error) {
    console.error("GET /api/ita/[code] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch ITA assessment data" },
      { status: 500 },
    );
  }
}
