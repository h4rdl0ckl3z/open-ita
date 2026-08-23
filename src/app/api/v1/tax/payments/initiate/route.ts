import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { taxAssessments, taxPaymentLogs } from "@/db/schema/eservices";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { assessmentId, paymentMethod } = body;

    const db = getDb();
    const [assessment] = await db
      .select()
      .from(taxAssessments)
      .where(eq(taxAssessments.id, assessmentId));

    if (!assessment) {
      return Response.json({ success: false, error: "ไม่พบรายการประเมินภาษี" }, { status: 404 });
    }

    if (assessment.status === "PAID") {
      return Response.json({ success: false, error: "รายการนี้ชำระแล้ว" }, { status: 409 });
    }

    // Generate a payment reference
    const paymentRef = `PAY-${assessmentId}-${Date.now()}`;

    // Log the payment initiation
    await db.insert(taxPaymentLogs).values({
      assessmentId,
      transactionRef: paymentRef,
      paymentMethod: paymentMethod || "PROMPTPAY",
      paidAmountInSatang: assessment.amountInSatang,
    });

    // Generate a mock QR payload (in production, call real payment gateway)
    const qrPayload = `00020101021230${assessment.amountInSatang}5303764540${assessment.amountInSatang / 100}6304`;

    return Response.json({
      success: true,
      paymentMethod: paymentMethod || "PROMPTPAY",
      paymentRef,
      payload: qrPayload,
      amountInSatang: assessment.amountInSatang,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    });
  } catch {
    return Response.json({ success: false, error: "Payment initiation failed" }, { status: 500 });
  }
}
