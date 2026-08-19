import { getDb } from "@/db";
import { buildingPermits } from "@/db/schema/eservices";
import { getApiSession } from "@/app/api/v1/_lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await getApiSession(request);
    if (!session?.user) {
      return Response.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const db = getDb();
    const result = await db.select().from(buildingPermits);
    return Response.json({ success: true, data: result });
  } catch {
    return Response.json({ success: true, data: [] });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getApiSession(request);
    if (!session?.user) {
      return Response.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const body = await request.json();
    const db = getDb();
    const [permit] = await db
      .insert(buildingPermits)
      .values({
        permitTrackingCode: body.permitTrackingCode,
        applicantId: session.user.id,
        blueprintFileUrls: body.blueprintFileUrls || [],
      })
      .returning();

    return Response.json({
      success: true,
      permitId: permit.id,
      permitTrackingCode: permit.permitTrackingCode,
    });
  } catch {
    return Response.json({ success: false, error: "Failed to create permit" }, { status: 500 });
  }
}
