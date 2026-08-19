import { getDb } from "@/db";
import { certificateRequests, certificateAuditLogs } from "@/db/schema/eservices";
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
    const result = await db.select().from(certificateRequests);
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
    const [cert] = await db
      .insert(certificateRequests)
      .values({
        requestCode: body.requestCode,
        requesterId: session.user.id,
        certificateType: body.certificateType,
      })
      .returning();

    await db.insert(certificateAuditLogs).values({
      actorId: session.user.id,
      action: "REQUEST_CREATED",
      targetType: "certificate_request",
      targetId: String(cert.id),
      metadata: { requestCode: cert.requestCode },
    });

    return Response.json({
      success: true,
      requestId: cert.id,
      requestCode: cert.requestCode,
      status: cert.status,
    });
  } catch {
    return Response.json({ success: false, error: "Failed" }, { status: 500 });
  }
}
