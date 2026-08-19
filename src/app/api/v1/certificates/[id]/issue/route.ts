import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { certificateRequests, certificateAuditLogs } from "@/db/schema/eservices";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const requestId = Number(id);
    const body = await request.json();
    const db = getDb();

    const [cert] = await db
      .update(certificateRequests)
      .set({
        status: "ISSUED",
        issuedPdfUrl: body.issuedPdfUrl,
        eWatermarkHash: body.eWatermarkHash,
        digitalSignatureHash: body.digitalSignatureHash,
        issuedAt: new Date(),
      })
      .where(eq(certificateRequests.id, requestId))
      .returning();

    await db.insert(certificateAuditLogs).values({
      actorId: body.actorId || "system",
      action: "CERTIFICATE_ISSUED",
      targetType: "certificate_request",
      targetId: String(cert.id),
      metadata: {
        requestCode: cert.requestCode,
        digitalSignatureHash: body.digitalSignatureHash,
      },
    });

    return Response.json({
      success: true,
      requestId: cert.id,
      status: cert.status,
      issuedAt: cert.issuedAt,
    });
  } catch {
    return Response.json({ success: false, error: "Issue failed" }, { status: 500 });
  }
}
