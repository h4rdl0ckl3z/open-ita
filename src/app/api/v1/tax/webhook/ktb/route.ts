import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { taxAssessments } from "@/db/schema/eservices";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const db = getDb();

    const assessmentId = body.assessmentId;
    if (assessmentId) {
      await db
        .update(taxAssessments)
        .set({ status: body.status === "00" ? "PAID" : "UNPAID" })
        .where(eq(taxAssessments.id, assessmentId));
    }

    return Response.json({ success: true, status: "PROCESSED" });
  } catch {
    return Response.json({ success: false, error: "Webhook processing failed" }, { status: 400 });
  }
}
