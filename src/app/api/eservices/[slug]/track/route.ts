import { NextResponse } from "next/server";

import { getDb } from "@/db";
import { eServiceStats, eServices } from "@/db/schema/content";
import { eq, sql } from "drizzle-orm";

export const runtime = "nodejs";

/**
 * `POST /api/eservices/[slug]/track?kind=service|manual` — e-service usage
 * counter (ITA/OIT §3.4). Increments the monthly bucket of `e_service_stats`
 * for the service: `kind=service` for the "เข้าสู่ระบบ" (access) button,
 * `kind=manual` for the usage manual (คู่มือ) button — the two O28 links.
 *
 * This is **usage statistics of the e-service itself**, recorded separately
 * from website visit statistics (the ITA caution explicitly forbids
 * substituting web-visit or document-throughput stats). The counter is
 * public (fire-and-forget from the public cards / detail page), so it must
 * stay cheap: one indexed upsert, no audit trail, no auth round-trip.
 *
 * Responses:
 * - `200 { ok: true, service: "<slug>" }` — counted (or skipped as a bot)
 * - `404 { ok: false, error }` — unknown slug / bad kind
 * - `500 { ok: false, error }` — database failure
 */
const KINDS = new Set(["service", "manual"]);

/** Skip obvious non-human traffic so the counter reflects real usage. */
const BOT_HINTS =
  /bot\b|crawl|spider|slurp|headless|scrape|monitor|uptime|postman|insomnia|\bcurl\b|\bwget\b|python|java(?=script)?\s*\d|node-fetch/i;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const url = new URL(request.url);
    const kind = url.searchParams.get("kind") ?? "service";
    if (!KINDS.has(kind)) {
      return NextResponse.json(
        { ok: false, error: `unknown kind "${kind}" — expected service|manual` },
        { status: 404 },
      );
    }

    // Anonymous counting endpoint — ignore bots / monitoring so the report
    // (used as ITA evidence) reflects real users, not crawlers.
    const ua = request.headers.get("user-agent") ?? "";
    if (BOT_HINTS.test(ua)) {
      return NextResponse.json({ ok: true, service: slug, skipped: "bot" });
    }

    const db = getDb();
    const [service] = await db
      .select({ id: eServices.id })
      .from(eServices)
      .where(eq(eServices.slug, slug))
      .limit(1);
    if (!service) {
      return NextResponse.json(
        { ok: false, error: `unknown e-service "${slug}"` },
        { status: 404 },
      );
    }

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    // One row per service × calendar month — upsert keeps the table small
    // and the monthly/quarterly report is a plain group-by. NOTE: the `set`
    // keys must be the camelCase property names (not the snake_case DB
    // column names — drizzle silently ignores unknown keys).
    const values =
      kind === "service"
        ? { clickCount: 1, manualCount: 0 }
        : { clickCount: 0, manualCount: 1 };
    const setClause =
      kind === "service"
        ? { clickCount: sql`${eServiceStats.clickCount} + 1` }
        : { manualCount: sql`${eServiceStats.manualCount} + 1` };

    await db
      .insert(eServiceStats)
      .values({ serviceId: service.id, year, month, ...values })
      .onConflictDoUpdate({
        target: [
          eServiceStats.serviceId,
          eServiceStats.year,
          eServiceStats.month,
        ],
        set: setClause,
      });

    return NextResponse.json({ ok: true, service: slug, kind });
  } catch (error) {
    console.error("track e-service usage failed:", error);
    return NextResponse.json(
      { ok: false, error: "tracking failed" },
      { status: 500 },
    );
  }
}
