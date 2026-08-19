import { getDb } from "@/db";
import { licenseApplications } from "@/db/schema/eservices";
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
    const result = await db.select().from(licenseApplications);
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
    const [application] = await db
      .insert(licenseApplications)
      .values({
        applicationCode: body.applicationCode,
        applicantId: session.user.id,
        businessType: body.businessType,
        attachedDocUrls: body.attachedDocUrls || [],
      })
      .returning();

    return Response.json({
      success: true,
      applicationId: application.id,
      applicationCode: application.applicationCode,
    });
  } catch {
    return Response.json({ success: false, error: "Failed to create application" }, { status: 500 });
  }
}
