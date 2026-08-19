import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { licenseApplications, licenseApprovals } from "@/db/schema/eservices";
import {
  WorkflowEngine,
  LICENSING_WORKFLOW,
} from "@/lib/workflow-engine";

const workflow = new WorkflowEngine(LICENSING_WORKFLOW);

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const applicationId = Number(id);
    const body = await request.json();
    const db = getDb();

    const [application] = await db
      .select()
      .from(licenseApplications)
      .where(eq(licenseApplications.id, applicationId));

    if (!application) {
      return Response.json({ success: false, error: "ไม่พบคำขอใบอนุญาตประกอบกิจการ" }, { status: 404 });
    }

    // Create workflow instance from DB data
    const instance = workflow.createInstance(application.id);
    instance.currentStep = application.currentWorkflowStep;
    instance.status = application.status as "PENDING" | "IN_PROGRESS" | "APPROVED" | "REJECTED";

    const role = body.role || "officer";
    const result = workflow.advanceStep(instance, {
      actorId: body.approverId || "system",
      role,
      decision: body.decision,
      remark: body.remark,
    });

    if (!result.success) {
      return Response.json({ success: false, error: result.error }, { status: 403 });
    }

    // Record approval
    const [approval] = await db
      .insert(licenseApprovals)
      .values({
        applicationId,
        approverId: body.approverId || "system",
        decision: body.decision,
        remark: body.remark,
      })
      .returning();

    // Update application status
    await db
      .update(licenseApplications)
      .set({
        currentWorkflowStep: result.currentStep,
        status: result.status,
      })
      .where(eq(licenseApplications.id, applicationId));

    return Response.json({
      success: true,
      approvalId: approval.id,
      workflowStatus: result.status,
      currentStep: result.currentStep,
      terminal: result.terminal,
    });
  } catch {
    return Response.json({ success: false, error: "Workflow failed" }, { status: 500 });
  }
}
