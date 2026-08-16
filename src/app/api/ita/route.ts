import { getItaAssessmentIndex } from "@/lib/data-service";
import { itaOptions, itaResponse, parseItaYear } from "@/lib/ita-api";

export const runtime = "nodejs";

/**
 * `GET /api/ita` — ITA / OIT assessment index (refactorCode/schema.md §3).
 *
 * Returns every indicator code (O1–O41) with its title and the progress
 * columns (`group` / `status` / `score`) — a lightweight manifest for the
 * ITA/OIT evaluator to discover the 41 assessment targets before fetching
 * the full payload from `GET /api/ita/[code]`. Public read-only.
 *
 * - `?year=2569` (optional) — report progress for that fiscal year instead
 *   of the latest available year.
 * - CORS `*` + `Cache-Control: public, max-age=3600, stale-while-revalidate`
 *   so external evaluation tools can poll without hammering the database.
 */
export async function GET(request: Request) {
  try {
    const year = parseItaYear(new URL(request.url).searchParams.get("year"));
    if (year === null) {
      return itaResponse(
        { error: "Invalid year — expected a fiscal year such as 2569" },
        { status: 400 },
      );
    }
    const index = await getItaAssessmentIndex(year);
    return itaResponse({ indicators: index });
  } catch (error) {
    console.error("GET /api/ita error:", error);
    return itaResponse(
      { error: "Failed to fetch ITA assessment index" },
      { status: 500 },
    );
  }
}

export async function OPTIONS() {
  return itaOptions();
}
