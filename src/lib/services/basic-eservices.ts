/**
 * OpenITA — Basic e-Services service (on-site submissions).
 *
 * Extracted from `data-service.ts` — provides public getters for basic
 * e-service submissions, approval steps, and notification records.
 * DB-only (admin manages real tables, no demo fallback).
 */

import { mockBasicEServices } from "@/data/mock-eservices";
import type {
  BasicEServiceApprovalStepRow,
  BasicEServiceAuditLogRow,
  BasicEServiceRow,
  BasicEServiceSubmissionRow,
} from "@/db/schema/e-service-basic";
import { IS_DEMO_MODE, queryOr } from "./_shared";

/* --------------------------------------------------------------------------
   Types
   -------------------------------------------------------------------------- */

/** Email record re-rendered from stored audit-log inputs. */
export type BasicSubmissionEmailRecord = {
  to: string;
  status: "approved" | "rejected";
  deliveryStatus: "sent" | "skipped" | "failed";
  subject: string;
  sentAt: Date;
  html: string;
};

/** LINE OA push record re-rendered from stored audit-log inputs. */
export type BasicSubmissionLineRecord = {
  to: string;
  status: "approved" | "rejected";
  deliveryStatus: "sent" | "skipped" | "failed";
  sentAt: Date;
  text: string;
};

/* --------------------------------------------------------------------------
   DB query helpers
   -------------------------------------------------------------------------- */

async function queryBasicEServices(): Promise<BasicEServiceRow[]> {
  const [{ basicEServices }, { getDb }, { asc }] = await Promise.all([
    import("@/db/schema/e-service-basic"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const rows = await db
    .select()
    .from(basicEServices)
    .orderBy(asc(basicEServices.sortOrder), asc(basicEServices.id));
  return rows.filter((row) => row.isActive);
}

async function buildSubmissionLines(
  submission: BasicEServiceSubmissionRow,
  service: BasicEServiceRow | null,
  logs: BasicEServiceAuditLogRow[],
): Promise<BasicSubmissionLineRecord[]> {
  const { lineNotificationText } = await import("@/lib/line");
  const { submissionTrackUrl } = await import("@/lib/mail-templates");
  const records: BasicSubmissionLineRecord[] = [];
  for (const log of logs) {
    if (log.action !== "LINE_SENT") continue;
    const metadata = (log.metadata ?? {}) as Record<string, unknown>;
    const status = metadata.status;
    const deliveryStatus = metadata.deliveryStatus;
    if (status !== "approved" && status !== "rejected") continue;
    if (
      deliveryStatus !== "sent" &&
      deliveryStatus !== "skipped" &&
      deliveryStatus !== "failed"
    ) {
      continue;
    }
    if (typeof metadata.to !== "string") continue;
    records.push({
      to: metadata.to,
      status,
      deliveryStatus,
      sentAt: log.createdAt,
      text: lineNotificationText({
        trackingCode: submission.trackingCode,
        serviceNameTh: service?.title.th ?? "e-Service",
        serviceNameEn: service?.title.en ?? "e-Service",
        status,
        adminResponse: submission.adminResponse,
        trackUrl: submissionTrackUrl(submission.trackingCode),
      }),
    });
  }
  return records;
}

async function buildSubmissionEmails(
  submission: BasicEServiceSubmissionRow,
  service: BasicEServiceRow | null,
  logs: BasicEServiceAuditLogRow[],
): Promise<BasicSubmissionEmailRecord[]> {
  const { submissionStatusEmail } = await import("@/lib/mail-templates");
  const records: BasicSubmissionEmailRecord[] = [];
  for (const log of logs) {
    if (log.action !== "EMAIL_SENT") continue;
    const metadata = (log.metadata ?? {}) as Record<string, unknown>;
    const status = metadata.status;
    const deliveryStatus = metadata.deliveryStatus;
    if (status !== "approved" && status !== "rejected") continue;
    if (
      deliveryStatus !== "sent" &&
      deliveryStatus !== "skipped" &&
      deliveryStatus !== "failed"
    ) {
      continue;
    }
    if (typeof metadata.to !== "string") continue;
    const message = submissionStatusEmail({
      to: metadata.to,
      trackingCode: submission.trackingCode,
      serviceNameTh: service?.title.th ?? "e-Service",
      serviceNameEn: service?.title.en ?? "e-Service",
      status,
      adminResponse: submission.adminResponse,
      trackUrl: (await import("@/lib/mail-templates")).submissionTrackUrl(
        submission.trackingCode,
      ),
    });
    records.push({
      to: metadata.to,
      status,
      deliveryStatus,
      subject: typeof metadata.subject === "string" ? metadata.subject : message.subject,
      sentAt: log.createdAt,
      html: message.html,
    });
  }
  return records;
}

/* --------------------------------------------------------------------------
   Public API
   -------------------------------------------------------------------------- */

/** All active basic e-services (the on-site application catalog). DB-first. */
export async function getBasicEServices(): Promise<BasicEServiceRow[]> {
  if (process.env.DATABASE_URL) {
    const rows = await queryOr(() => queryBasicEServices(), []);
    if (rows.length > 0) return rows;
  }
  if (IS_DEMO_MODE) return mockBasicEServices;
  return [];
}

/** One basic e-service by its `serviceCode` (e.g. "SERV-COMPLAINT"). */
export async function getBasicEServiceByCode(
  serviceCode: string,
): Promise<BasicEServiceRow | undefined> {
  const services = await getBasicEServices();
  return services.find((service) => service.serviceCode === serviceCode);
}

/**
 * All basic-e-service submissions for the admin review page, newest first,
 * with the owning service, approval steps, emails, and LINE records.
 * DB-only — no demo fallback.
 */
export async function getBasicEServiceSubmissionsForAdmin(): Promise<
  Array<{
    submission: BasicEServiceSubmissionRow;
    service: BasicEServiceRow | null;
    steps: BasicEServiceApprovalStepRow[];
    emails: BasicSubmissionEmailRecord[];
    lines: BasicSubmissionLineRecord[];
  }>
> {
  if (!process.env.DATABASE_URL) return [];

  try {
    const [
      {
        basicEServices,
        basicEServiceSubmissions,
        basicEServiceApprovalSteps,
        basicEServiceAuditLogs,
      },
      { getDb },
      { and, desc, eq, inArray },
      mailTemplates,
    ] = await Promise.all([
      import("@/db/schema/e-service-basic"),
      import("@/db"),
      import("drizzle-orm"),
      import("@/lib/mail-templates"),
    ]);
    const db = getDb();
    const submissions = await db
      .select()
      .from(basicEServiceSubmissions)
      .orderBy(desc(basicEServiceSubmissions.submittedAt));
    const serviceIds = [...new Set(submissions.map((row) => row.serviceId))];
    const submissionIds = submissions.map((row) => row.id);
    const [services, allSteps, emailLogs, lineLogs] = await Promise.all([
      serviceIds.length > 0
        ? db.select().from(basicEServices).where(inArray(basicEServices.id, serviceIds))
        : Promise.resolve([] as BasicEServiceRow[]),
      db
        .select()
        .from(basicEServiceApprovalSteps)
        .orderBy(
          basicEServiceApprovalSteps.submissionId,
          basicEServiceApprovalSteps.stepOrder,
        ),
      submissionIds.length > 0
        ? db
            .select()
            .from(basicEServiceAuditLogs)
            .where(
              and(
                inArray(basicEServiceAuditLogs.submissionId, submissionIds),
                eq(basicEServiceAuditLogs.action, "EMAIL_SENT"),
              ),
            )
            .orderBy(basicEServiceAuditLogs.createdAt)
        : Promise.resolve([] as BasicEServiceAuditLogRow[]),
      submissionIds.length > 0
        ? db
            .select()
            .from(basicEServiceAuditLogs)
            .where(
              and(
                inArray(basicEServiceAuditLogs.submissionId, submissionIds),
                eq(basicEServiceAuditLogs.action, "LINE_SENT"),
              ),
            )
            .orderBy(basicEServiceAuditLogs.createdAt)
        : Promise.resolve([] as BasicEServiceAuditLogRow[]),
    ]);

    const serviceById = new Map(services.map((row) => [row.id, row]));
    const lineLogsBySubmission = new Map<number, BasicEServiceAuditLogRow[]>();
    for (const log of lineLogs) {
      const list = lineLogsBySubmission.get(log.submissionId) ?? [];
      list.push(log);
      lineLogsBySubmission.set(log.submissionId, list);
    }
    const emailsBySubmission = new Map<number, BasicSubmissionEmailRecord[]>();
    for (const log of emailLogs) {
      const metadata = (log.metadata ?? {}) as Record<string, unknown>;
      const submission = submissions.find((row) => row.id === log.submissionId);
      const service = submission
        ? serviceById.get(submission.serviceId)
        : undefined;
      const status = metadata.status;
      const deliveryStatus = metadata.deliveryStatus;
      if (status !== "approved" && status !== "rejected") continue;
      if (
        deliveryStatus !== "sent" &&
        deliveryStatus !== "skipped" &&
        deliveryStatus !== "failed"
      ) {
        continue;
      }
      if (!submission || typeof metadata.to !== "string") continue;

      const message = mailTemplates.submissionStatusEmail({
        to: metadata.to,
        trackingCode: submission.trackingCode,
        serviceNameTh: service?.title.th ?? "e-Service",
        serviceNameEn: service?.title.en ?? "e-Service",
        status,
        adminResponse: submission.adminResponse,
        trackUrl: mailTemplates.submissionTrackUrl(submission.trackingCode),
      });

      const list = emailsBySubmission.get(log.submissionId) ?? [];
      list.push({
        to: metadata.to,
        status,
        deliveryStatus,
        subject: typeof metadata.subject === "string" ? metadata.subject : message.subject,
        sentAt: log.createdAt,
        html: message.html,
      });
      emailsBySubmission.set(log.submissionId, list);
    }

    return Promise.all(
      submissions.map(async (submission) => ({
        submission,
        service: serviceById.get(submission.serviceId) ?? null,
        steps: allSteps.filter((step) => step.submissionId === submission.id),
        emails: emailsBySubmission.get(submission.id) ?? [],
        lines: await buildSubmissionLines(
          submission,
          serviceById.get(submission.serviceId) ?? null,
          lineLogsBySubmission.get(submission.id) ?? [],
        ),
      })),
    );
  } catch (error) {
    console.error("[data-service] getBasicEServiceSubmissionsForAdmin failed:", error);
    return [];
  }
}

/**
 * Full dossier of a single submission for the admin detail page
 * (`/admin/eservices/submissions/[id]`).
 */
export async function getBasicEServiceSubmissionById(
  id: number,
): Promise<{
  submission: BasicEServiceSubmissionRow;
  service: BasicEServiceRow | null;
  steps: BasicEServiceApprovalStepRow[];
  auditLogs: BasicEServiceAuditLogRow[];
  emails: BasicSubmissionEmailRecord[];
  lines: BasicSubmissionLineRecord[];
} | null> {
  if (!process.env.DATABASE_URL || !Number.isInteger(id) || id < 1) return null;

  const [
    {
      basicEServices,
      basicEServiceSubmissions,
      basicEServiceApprovalSteps,
      basicEServiceAuditLogs,
    },
    { getDb },
    { asc, eq },
  ] = await Promise.all([
    import("@/db/schema/e-service-basic"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const [submission] = await db
    .select()
    .from(basicEServiceSubmissions)
    .where(eq(basicEServiceSubmissions.id, id))
    .limit(1);
  if (!submission) return null;

  const [services, steps, auditLogs] = await Promise.all([
    db.select().from(basicEServices).where(eq(basicEServices.id, submission.serviceId)),
    db
      .select()
      .from(basicEServiceApprovalSteps)
      .where(eq(basicEServiceApprovalSteps.submissionId, submission.id))
      .orderBy(basicEServiceApprovalSteps.stepOrder),
    db
      .select()
      .from(basicEServiceAuditLogs)
      .where(eq(basicEServiceAuditLogs.submissionId, submission.id))
      .orderBy(asc(basicEServiceAuditLogs.createdAt)),
  ]);

  return {
    submission,
    service: services[0] ?? null,
    steps,
    auditLogs,
    emails: await buildSubmissionEmails(submission, services[0] ?? null, auditLogs),
    lines: await buildSubmissionLines(submission, services[0] ?? null, auditLogs),
  };
}
