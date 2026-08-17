import type {
  ApprovalAuditLogRow,
  ApprovalDocumentRow,
  ApprovalStepRow,
} from "@/db/schema/approval";

/**
 * e-CMS 2.0 / e-Saraban exchange (`docs/e-sarabun.md` §1–§2).
 *
 * Two pieces:
 *
 * - `buildSarabanPayload(doc, steps, auditLogs)` — serializes an approval
 *   document into the e-CMS 2.0 JSON shape used for inter-agency letter
 *   exchange: document number, category, speed/secrecy classes, sender /
 *   receiver agency codes, the e-CMS `messageId` (from `saraban_metadata` or
 *   generated), plus the verification trail (steps with digital-signature
 *   hashes + the audit timeline) — the payload external systems need to
 *   verify an OIT certification.
 * - `sendToECms(payload)` — a **mock adapter** for the destination agency:
 *   when `ECMS_2_ENDPOINT` is configured it POSTs the payload there
 *   (`Content-Type: application/json`); otherwise it logs the payload and
 *   returns a mock delivery receipt. Idempotent per message id — a payload
 *   whose `ecms_message_id` was already sent is reported as delivered
 *   without a second POST (in-process cache; restart resets it).
 */

export interface SarabanPayload {
  ecms_message_id: string;
  document_number: string;
  document_category: string;
  title: { th: string; en: string };
  status: string;
  /** ชั้นความเร็ว */ speed_class: "normal" | "urgent" | "very_urgent" | "top_secret" | null;
  /** ชั้นความลับ */ secret_class: "normal" | "secret" | "top_secret" | null;
  sender_agency_code: string | null;
  receiver_agency_code: string | null;
  submitted_at: string | null;
  completed_at: string | null;
  attachments: Array<{ fileName: string; fileUrl: string; fileSize: number }>;
  /** Verification trail — each step with its digital signature hash. */
  steps: Array<{
    step_order: number;
    step_name: { th: string; en: string };
    status: string;
    action_taken_at: string | null;
    digital_signature_hash: string | null;
  }>;
  /** Audit timeline (approval_audit_logs). */
  timeline: Array<{
    action: string;
    actor_user_id: string;
    comment: string | null;
    created_at: string;
  }>;
}

export function buildSarabanPayload(
  doc: ApprovalDocumentRow,
  steps: ApprovalStepRow[],
  auditLogs: ApprovalAuditLogRow[],
): SarabanPayload {
  const meta = doc.sarabanMetadata ?? {};
  const messageId =
    meta.ecmsMessageId ?? `ECMS-${doc.documentNumber}-${doc.id}`;
  return {
    ecms_message_id: messageId,
    document_number: doc.documentNumber,
    document_category: doc.documentCategory,
    title: doc.title,
    status: doc.status,
    speed_class: meta.speedClass ?? null,
    secret_class: meta.secretClass ?? null,
    sender_agency_code: meta.senderAgencyCode ?? null,
    receiver_agency_code: meta.receiverAgencyCode ?? null,
    submitted_at: doc.submittedAt?.toISOString() ?? null,
    completed_at: doc.completedAt?.toISOString() ?? null,
    attachments: (doc.attachments ?? []).map((a) => ({
      fileName: a.fileName,
      fileUrl: a.fileUrl,
      fileSize: a.fileSize,
    })),
    steps: steps.map((step) => ({
      step_order: step.stepOrder,
      step_name: step.stepName,
      status: step.status,
      action_taken_at: step.actionTakenAt?.toISOString() ?? null,
      digital_signature_hash: step.digitalSignatureHash ?? null,
    })),
    timeline: auditLogs.map((log) => ({
      action: log.action,
      actor_user_id: log.actorUserId,
      comment: log.comment ?? null,
      created_at: log.createdAt.toISOString(),
    })),
  };
}

export interface ECmsDeliveryReceipt {
  ok: boolean;
  adapter: "mock" | "e-cms";
  messageId: string;
  deliveredAt: string;
  endpoint?: string;
  error?: string;
}

/** In-process dedupe so re-sending the same message id is a no-op. */
const delivered = new Set<string>();

/**
 * Mock / configurable e-CMS 2.0 adapter. With `ECMS_2_ENDPOINT` set it
 * performs a real POST; otherwise it logs the payload (the mock delivery
 * target for the destination agency) and returns a receipt. Never throws —
 * callers get `{ ok: false, error }` on failure.
 */
export async function sendToECms(payload: SarabanPayload): Promise<ECmsDeliveryReceipt> {
  const messageId = payload.ecms_message_id;
  const deliveredAt = new Date().toISOString();

  // Idempotent per message id.
  if (delivered.has(messageId)) {
    return { ok: true, adapter: "mock", messageId, deliveredAt, error: "already-delivered" };
  }

  const endpoint = process.env.ECMS_2_ENDPOINT;
  if (endpoint) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) {
        return {
          ok: false,
          adapter: "e-cms",
          messageId,
          deliveredAt,
          endpoint,
          error: `e-CMS responded ${response.status}`,
        };
      }
      delivered.add(messageId);
      return { ok: true, adapter: "e-cms", messageId, deliveredAt, endpoint };
    } catch (error) {
      return {
        ok: false,
        adapter: "e-cms",
        messageId,
        deliveredAt,
        endpoint,
        error: error instanceof Error ? error.message : "network error",
      };
    }
  }

  // Mock mode — log the payload (the "destination agency" receives it in the
  // server log) and report delivery.
  console.log(
    `[e-CMS mock] delivering message ${messageId} → ${payload.receiver_agency_code ?? "(unaddressed)"}`,
    JSON.stringify(payload),
  );
  delivered.add(messageId);
  return { ok: true, adapter: "mock", messageId, deliveredAt };
}
