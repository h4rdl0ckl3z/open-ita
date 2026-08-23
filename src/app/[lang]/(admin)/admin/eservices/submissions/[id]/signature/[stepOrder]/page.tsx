import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Printer, ShieldCheck } from "lucide-react";

import { getDictionary } from "@/i18n/request";
import { getBasicEServiceSubmissionById, getUsersByIds } from "@/lib/data-service";
import { getLocalizedText } from "@/lib/i18n-utils";
import { buildMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/config";
import Image from "next/image";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; id: string; stepOrder: string }>;
}): Promise<Metadata> {
  const [{ lang, id }, dict] = await Promise.all([params, getDictionary()]);
  const dossier = await getBasicEServiceSubmissionById(Number.parseInt(id, 10));
  return buildMetadata({
    lang: lang as "th" | "en",
    path: "admin/eservices/submissions",
    title: dossier
      ? `${dict.admin.basicEServiceSubmissions.certTitle} — ${dossier.submission.trackingCode}`
      : dict.admin.basicEServiceSubmissions.certTitle,
    description: dict.admin.basicEServiceSubmissions.certTitle,
  });
}

/**
 * Printable digital-signature certificate for one approved step of a basic
 * e-service submission: signer, signature hash, step, timestamp and the
 * tracking code — with a print / save-as-PDF button (the page is styled for
 * A4 printing via the print media query below).
 */
export default async function SignatureCertificatePage({
  params,
}: {
  params: Promise<{ lang: string; id: string; stepOrder: string }>;
}) {
  const [{ lang, id, stepOrder }, dict] = await Promise.all([
    params,
    getDictionary(),
  ]);
  const t = dict.admin.basicEServiceSubmissions;
  const isTh = lang === "th";

  const dossier = await getBasicEServiceSubmissionById(Number.parseInt(id, 10));
  if (!dossier) notFound();

  const order = Number.parseInt(stepOrder, 10);
  const step = dossier.steps.find((item) => item.stepOrder === order);
  if (!step || !step.digitalSignatureHash || !step.actionTakenAt) notFound();

  const [signer] = await getUsersByIds([step.approverUserId]);
  const signerName =
    signer?.name ?? step.approverUserId ?? (isTh ? "เจ้าหน้าที่" : "Officer");

  const roleLabel = step.approverRole
    ? t.roleLabels[step.approverRole as keyof typeof t.roleLabels] ??
      step.approverRole
    : null;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      {/* Toolbar — hidden when printing */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/${lang}/admin/eservices/submissions/${dossier.submission.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t.back}
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
        >
          <Printer className="size-4" aria-hidden />
          {t.certPrint}
        </button>
      </div>

      {/* Certificate */}
      <div className="certificate mt-6 rounded-2xl border-2 border-gold/40 bg-card p-8 sm:p-12">
        <div className="flex flex-col items-center gap-4 border-b-2 border-gold/40 pb-8 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="size-7" aria-hidden />
          </span>
          <div>
            <p className="text-xs font-bold tracking-[0.25em] text-gold-foreground uppercase dark:text-gold">
              {isTh ? SITE_CONFIG.orgName.th : SITE_CONFIG.orgName.en}
            </p>
            <h1 className="mt-2 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {t.certTitle}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {t.certIssuedLabel}:{" "}
              {new Date().toLocaleString(isTh ? "th-TH" : "en-GB")}
            </p>
          </div>
        </div>

        <dl className="mt-8 grid gap-x-8 gap-y-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {t.trackingCol}
            </dt>
            <dd className="mt-1 font-mono text-lg font-bold text-primary">
              {dossier.submission.trackingCode}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {t.serviceCol}
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {dossier.service
                ? getLocalizedText(dossier.service.title, lang)
                : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {t.certStepLabel}
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              #{step.stepOrder} {getLocalizedText(step.stepName, lang)}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {t.certSignerLabel}
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {signerName}
              {signer?.email && (
                <span className="ml-2 text-xs text-muted-foreground">
                  {signer.email}
                </span>
              )}
            </dd>
          </div>
          {roleLabel && (
            <div>
              <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                {t.assignedRoleLabel}
              </dt>
              <dd className="mt-1 font-medium text-foreground">{roleLabel}</dd>
            </div>
          )}
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {t.decidedAtLabel}
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {new Date(step.actionTakenAt).toLocaleString(isTh ? "th-TH" : "en-GB")}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {t.certHashLabel}
            </dt>
            <dd className="mt-1 break-all rounded-lg border border-border bg-muted/60 p-3 font-mono text-xs text-foreground">
              {step.digitalSignatureHash}
            </dd>
          </div>
          {step.signatureUrl && (
            <div className="sm:col-span-2">
              <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                {t.signatureLabel}
              </dt>
              <dd className="mt-2">
                <Image
                  src={step.signatureUrl}
                  alt={t.signatureLabel}
                  width={120}
                  height={60}
                  className="max-h-28 rounded-lg border border-border bg-white object-contain p-2"
                />
              </dd>
            </div>
          )}
        </dl>

        <p className="mt-10 border-t border-border pt-6 text-center text-xs leading-relaxed text-muted-foreground">
          {t.certNote}
          <br />
          {dossier.submission.trackingCode} ·{" "}
          {new Date(step.actionTakenAt).toISOString()}
        </p>
      </div>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: #fff !important; }
          .certificate {
            border: 2px solid #b45309 !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  );
}
