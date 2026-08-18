import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Inbox } from "lucide-react";

import { ApproverDashboard } from "@/components/eservices/ApproverDashboard";
import { getDictionary, getLocale } from "@/i18n/request";
import { getAdminSession } from "@/lib/auth-guard";
import { getBasicEServiceSubmissionsForAdmin } from "@/lib/data-service";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin/eservices/dashboard",
    title: dict.admin.basicEServiceSubmissions.dashboard.title,
    description: dict.admin.basicEServiceSubmissions.dashboard.subtitle,
  });
}

/**
 * Approver dashboard — the submissions whose next pending approval step is
 * routed to the current user's role (or to any administrator). Inline
 * approve/reject with the same digital-signature flow as the submission
 * detail page; role filters let a superAdmin work through each queue.
 */
export default async function ApproverDashboardPage() {
  const [dict, lang, session, rows] = await Promise.all([
    getDictionary(),
    getLocale(),
    getAdminSession(),
    getBasicEServiceSubmissionsForAdmin(),
  ]);
  const t = dict.admin.basicEServiceSubmissions;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <Link
        href={`/${lang}/admin/eservices`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {t.back}
      </Link>
      <p className="mt-6 text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {t.dashboard.title}
      </p>
      <h1 className="mt-3 flex items-center gap-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        <Inbox className="size-8 text-gold-foreground dark:text-gold" aria-hidden />
        {t.dashboard.title}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {t.dashboard.subtitle}
      </p>

      <div className="mt-8">
        <ApproverDashboard
          rows={rows}
          dict={dict}
          lang={lang}
          currentRole={session?.user.role ?? null}
        />
      </div>
    </div>
  );
}
