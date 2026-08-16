import { getItaAssessmentByCode } from "@/lib/data-service";
import { itaOptions, itaResponse, parseItaYear } from "@/lib/ita-api";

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
 * - `?year=2569` (optional) — return only that fiscal year's disclosure
 *   record (`years: []` when the year has no row for the code).
 * - CORS `*` + `Cache-Control` (see `src/lib/ita-api.ts`) so external
 *   evaluation tools can call repeatedly without hammering the database.
 * - `200` — the payload (`{ itaCode, title, years: [...] }`)
 * - `400` — malformed `year`
 * - `404` — unknown / malformed code (e.g. `/api/ita/xyz` or `/api/ita/042`)
 * - `500` — database failure
 *
 * Public read-only endpoint (assessment data is public information — the
 * same disclosure the public portal renders, in machine-readable JSON).
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  try {
    const { code } = await params;
    // Assessment codes are the 41 ITA indicators O1–O41 (the API contract is
    // /api/ita/o1..o41); anything else is not an assessment target.
    if (!/^o?\d{1,2}$/i.test(code)) {
      return itaResponse(
        { error: "Invalid ITA code — expected O1–O41" },
        { status: 404 },
      );
    }
    const normalized = code.replace(/^o/i, "").toUpperCase();
    const number = Number(normalized);
    if (!Number.isInteger(number) || number < 1 || number > 41) {
      return itaResponse(
        { error: "Invalid ITA code — expected O1–O41" },
        { status: 404 },
      );
    }

    const year = parseItaYear(new URL(request.url).searchParams.get("year"));
    if (year === null) {
      return itaResponse(
        { error: "Invalid year — expected a fiscal year such as 2569" },
        { status: 400 },
      );
    }

    const assessment = await getItaAssessmentByCode(`O${number}`, year);
    if (!assessment) {
      return itaResponse(
        { error: `ITA indicator O${number} not found` },
        { status: 404 },
      );
    }
    return itaResponse(assessment);
  } catch (error) {
    console.error("GET /api/ita/[code] error:", error);
    return itaResponse(
      { error: "Failed to fetch ITA assessment data" },
      { status: 500 },
    );
  }
}

export async function OPTIONS() {
  return itaOptions();
}
