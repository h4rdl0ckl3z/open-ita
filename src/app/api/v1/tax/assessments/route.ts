import { getDb } from "@/db";
import { taxAssessments } from "@/db/schema/eservices";
import { getApiSession } from "@/app/api/v1/_lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    // Require authenticated session — unauthenticated requests get 401.
    const session = await getApiSession(request);
    if (!session?.user) {
      return Response.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const db = getDb();
    // TODO: filter by session.user.id once a user-profiles → national-ID
    // mapping table is added. For now, authenticated users see all records
    // (admin/staff view).
    const result = await db.select().from(taxAssessments);
    return Response.json({ success: true, data: result });
  } catch {
    return Response.json({ success: true, data: [] });
  }
}
