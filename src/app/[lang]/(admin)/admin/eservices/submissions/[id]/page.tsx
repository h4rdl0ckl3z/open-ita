import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { BasicSubmissionDetail } from "@/components/eservices/BasicSubmissionDetail";
import { getDictionary } from "@/i18n/request";
import {
  getBasicEServiceSubmissionById,
  getUsersByIds,
} from "@/lib/data-service";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}): Promise<Metadata> {
  const [{ lang, id }, dict] = await Promise.all([params, getDictionary()]);
  const dossier = await getBasicEServiceSubmissionById(Number.parseInt(id, 10));
  return buildMetadata({
    lang: lang as "th" | "en",
    path: "admin/eservices/submissions",
    title: dossier
      ? `${dossier.submission.trackingCode} — ${dict.admin.basicEServiceSubmissions.title}`
      : dict.admin.basicEServiceSubmissions.title,
    description: dict.admin.basicEServiceSubmissions.subtitle,
  });
}

/**
 * Per-submission dossier page for the basic e-services admin review screen:
 * full form data, attachments, approval steps, the complete audit timeline
 * and the notification emails sent to the applicant (with delivery status).
 * Guards/actions live in `e-service-basic-actions`; the page is protected by
 * the admin layout.
 */
export default async function BasicSubmissionDetailPage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const [{ lang, id }, dict] = await Promise.all([params, getDictionary()]);
  const dossier = await getBasicEServiceSubmissionById(Number.parseInt(id, 10));
  if (!dossier) notFound();

  // Resolve approval-step signers (user ids → display names) so the review
  // screen and the signature certificate show real names.
  const users = await getUsersByIds(dossier.steps.map((step) => step.approverUserId));
  const userById = Object.fromEntries(
    users.map((user) => [user.id, user]),
  ) as Record<string, { name: string; email: string | null }>;

  const t = dict.admin.basicEServiceSubmissions;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <Link
        href={`/${lang}/admin/eservices/submissions`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {t.back}
      </Link>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
            {t.title}
          </p>
          <h1 className="mt-3 font-mono text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {dossier.submission.trackingCode}
          </h1>
        </div>
        <a
          href={`/api/admin/eservices/submissions/export?format=pdf&lang=${lang}&id=${dossier.submission.id}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
        >
          {t.exportPdfOne}
        </a>
      </div>

      <div className="mt-8">
        <BasicSubmissionDetail
          dossier={dossier}
          dict={dict}
          lang={lang}
          userById={userById}
        />
      </div>
    </div>
  );
}
