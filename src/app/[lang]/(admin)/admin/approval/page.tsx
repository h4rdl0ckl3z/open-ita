import type { Metadata } from "next";
import { FileCheck2 } from "lucide-react";

import {
  listApprovalDocuments,
  listApprovalTemplates,
} from "@/app/actions/approval";
import { ApprovalManager } from "@/components/admin/approval/ApprovalManager";
import { getAdminSession } from "@/lib/auth-guard";
import { getDictionary, getLocale } from "@/i18n/request";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin/approval",
    title: dict.admin.approval.title,
    description: dict.admin.approval.subtitle,
  });
}

/**
 * Admin e-Approval management — `/admin/approval`. Lists every approval
 * document with its status/urgency/template, creates new documents from an
 * approval template (with e-Saraban metadata + attachments), approves or
 * rejects each step with a digital-signature hash, shows the audit
 * timeline, and exports/sends documents to the destination agency through
 * the e-CMS 2.0 adapter (`docs/e-sarabun.md` §2).
 */
export default async function AdminApprovalPage() {
  const [dict, lang, session] = await Promise.all([
    getDictionary(),
    getLocale(),
    getAdminSession(),
  ]);
  const [documents, templates] = await Promise.all([
    listApprovalDocuments(),
    listApprovalTemplates(),
  ]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {dict.admin.approval.title}
      </p>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {dict.admin.approval.title}
        </h1>
        <p className="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground">
          <FileCheck2 className="size-4" aria-hidden />
          {documents.length} {dict.admin.approval.docLabel}
        </p>
      </div>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {dict.admin.approval.subtitle}
      </p>

      <div className="mt-8">
        <ApprovalManager
          dict={dict}
          lang={lang}
          initialDocuments={documents}
          templates={templates}
          currentUserId={session?.user.id ?? ""}
        />
      </div>
    </div>
  );
}
