/**
 * OpenITA — Local workflow engine.
 *
 * Simple step-based approval workflow for e-service microservice tables.
 * Replaces the non-existent @open-ita/workflow-engine package.
 *
 * Each workflow is an array of steps with role-based routing. The engine
 * tracks the current step and advances it on approve/reject decisions.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type WorkflowStepStatus = "PENDING" | "IN_PROGRESS" | "APPROVED" | "REJECTED";

export interface WorkflowStepDef {
  name: string;
  requiredRole?: string;
}

export interface WorkflowInstance {
  id: number | string;
  currentStep: number;
  status: WorkflowStepStatus;
  steps: WorkflowStepDef[];
}

export interface AdvanceInput {
  actorId: string;
  role?: string;
  decision: "APPROVED" | "REJECTED";
  remark?: string;
  signatureHash?: string;
}

export interface AdvanceResult {
  success: boolean;
  error?: string;
  currentStep: number;
  status: WorkflowStepStatus;
  terminal: boolean;
  record: boolean;
}

// ---------------------------------------------------------------------------
// Workflow definitions
// ---------------------------------------------------------------------------

export const BUILDING_PERMIT_WORKFLOW: WorkflowStepDef[] = [
  { name: "Submit", requiredRole: undefined },
  { name: "Officer Review", requiredRole: "officer" },
  { name: "Engineer Sign", requiredRole: "engineer" },
  { name: "Director Approval", requiredRole: "director" },
];

export const LICENSING_WORKFLOW: WorkflowStepDef[] = [
  { name: "Submit", requiredRole: undefined },
  { name: "Officer Review", requiredRole: "officer" },
  { name: "Health Inspection", requiredRole: "inspector" },
  { name: "Director Approval", requiredRole: "director" },
];

// ---------------------------------------------------------------------------
// Engine
// ---------------------------------------------------------------------------

export class WorkflowEngine {
  private steps: WorkflowStepDef[];

  constructor(steps: WorkflowStepDef[]) {
    this.steps = steps;
  }

  createInstance(id: number | string): WorkflowInstance {
    return {
      id,
      currentStep: 1,
      status: "PENDING",
      steps: [...this.steps],
    };
  }

  advanceStep(instance: WorkflowInstance, input: AdvanceInput): AdvanceResult {
    const totalSteps = this.steps.length;

    // Validate current step
    if (instance.currentStep < 1 || instance.currentStep > totalSteps) {
      return { success: false, error: "Invalid workflow step", currentStep: instance.currentStep, status: instance.status, terminal: false, record: false };
    }

    // Role-based guard: if the step has a required role, check it
    const stepDef = this.steps[instance.currentStep - 1];
    if (stepDef.requiredRole && input.role && input.role !== stepDef.requiredRole) {
      // superAdmin bypasses role checks
      if (input.role !== "superAdmin") {
        return { success: false, error: `Step requires role: ${stepDef.requiredRole}`, currentStep: instance.currentStep, status: instance.status, terminal: false, record: false };
      }
    }

    if (input.decision === "REJECTED") {
      return {
        success: true,
        currentStep: instance.currentStep,
        status: "REJECTED",
        terminal: true,
        record: false,
      };
    }

    // Approved
    const isLastStep = instance.currentStep >= totalSteps;
    if (isLastStep) {
      return {
        success: true,
        currentStep: instance.currentStep,
        status: "APPROVED",
        terminal: true,
        record: input.signatureHash !== undefined,
      };
    }

    // Advance to next step
    const nextStep = instance.currentStep + 1;
    return {
      success: true,
      currentStep: nextStep,
      status: "IN_PROGRESS",
      terminal: false,
      record: input.signatureHash !== undefined,
    };
  }
}
