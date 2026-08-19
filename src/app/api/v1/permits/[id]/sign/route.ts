import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { buildingPermits, buildingPermitSignatures } from "@/db/schema/eservices";
import {
  WorkflowEngine,
  BUILDING_PERMIT_WORKFLOW,
} from "@/lib/workflow-engine";

const workflow = new WorkflowEngine(BUILDING_PERMIT_WORKFLOW);

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const permitId = Number(id);
    const body = await request.json();
    const db = getDb();

    const [permit] = await db
      .select()
      .from(buildingPermits)
      .where(eq(buildingPermits.id, permitId));

    if (!permit) {
      return Response.json({ success: false, error: "ไม่พบคำขอใบอนุญาตก่อสร้าง" }, { status: 404 });
    }

    // Create workflow instance from DB data
    const instance = workflow.createInstance(permit.id);
    instance.currentStep = permit.currentWorkflowStep;
    instance.status = permit.status as "PENDING" | "IN_PROGRESS" | "APPROVED" | "REJECTED";

    const role = body.role || "officer";
    const result = workflow.advanceStep(instance, {
      actorId: body.engineerOfficerId || "system",
      role,
      decision: body.decision === "REJECTED" ? "REJECTED" : "APPROVED",
      remark: body.remark,
      signatureHash: body.digitalSignatureHash,
    });

    if (!result.success) {
      return Response.json({ success: false, error: result.error }, { status: 403 });
    }

    // Record signature if approved
    let signatureId = 0;
    if (result.record && body.decision !== "REJECTED") {
      const [sig] = await db
        .insert(buildingPermitSignatures)
        .values({
          permitId,
          engineerOfficerId: body.engineerOfficerId || "system",
          digitalSignatureHash: body.digitalSignatureHash || "mock-hash",
          signedPdfUrl: body.signedPdfUrl || "",
        })
        .returning();
      signatureId = sig.id;
    }

    // Update permit status
    await db
      .update(buildingPermits)
      .set({
        currentWorkflowStep: result.currentStep,
        status: result.status,
      })
      .where(eq(buildingPermits.id, permitId));

    return Response.json({
      success: true,
      signatureId,
      workflowStatus: result.status,
      currentStep: result.currentStep,
      terminal: result.terminal,
    });
  } catch {
    return Response.json({ success: false, error: "Workflow failed" }, { status: 500 });
  }
}
