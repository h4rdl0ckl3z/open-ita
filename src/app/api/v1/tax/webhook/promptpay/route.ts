import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { taxAssessments } from "@/db/schema/eservices";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const db = getDb();

    // In production, verify webhook signature and parse assessment ID
    const assessmentId = body.assessmentId;
    if (assessmentId) {
      await db
        .update(taxAssessments)
        .set({ status: body.status === "SUCCESS" ? "PAID" : "UNPAID" })
        .where(eq(taxAssessments.id, assessmentId));
    }

    return Response.json({ success: true, status: "PROCESSED" });
  } catch {
    return Response.json({ success: false, error: "Webhook processing failed" }, { status: 400 });
  }
}
