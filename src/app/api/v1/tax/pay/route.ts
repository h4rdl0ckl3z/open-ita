import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { taxAssessments, taxPaymentLogs } from "@/db/schema/eservices";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { assessmentId, paymentMethod, transactionRef, amountInSatang } = body;

    const db = getDb();
    const [payment] = await db
      .insert(taxPaymentLogs)
      .values({
        assessmentId,
        transactionRef,
        paymentMethod,
        paidAmountInSatang: amountInSatang,
      })
      .returning();

    await db
      .update(taxAssessments)
      .set({ status: "PAID" })
      .where(eq(taxAssessments.id, assessmentId));

    return Response.json({ success: true, transactionId: payment.id });
  } catch {
    return Response.json({ success: false, error: "Payment recording failed" }, { status: 500 });
  }
}
