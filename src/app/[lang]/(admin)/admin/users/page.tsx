import type { Metadata } from "next";
import { Users } from "lucide-react";

import { AdminUsersTable } from "@/components/admin/AdminUsersTable";
import { listAdminUsers } from "@/app/actions/user-admin-actions";
import { getAdminSession } from "@/lib/auth-guard";
import { getDictionary, getLocale } from "@/i18n/request";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin/users",
    title: dict.admin.users.title,
    description: dict.admin.users.subtitle,
  });
}

/**
 * Admin user & role management — `/admin/users`. Lists every Better Auth
 * account with an inline role dropdown (officer / director / itaCoordinator /
 * superAdmin), ban/unban and delete actions. All writes go through the
 * `USER_ADMIN` server actions (superAdmin-guarded, audit-logged, RBAC-gated
 * by the Better Auth admin plugin). The page itself is guarded by the admin
 * layout; the current session's id is passed so the table can lock the
 * self row (no self-demotion / self-ban / self-delete).
 */
export default async function AdminUsersPage() {
  const [dict, lang, session] = await Promise.all([
    getDictionary(),
    getLocale(),
    getAdminSession(),
  ]);
  const result = await listAdminUsers();
  const users = result.ok ? result.users : [];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {dict.admin.users.title}
      </p>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {dict.admin.users.title}
        </h1>
        <p className="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground">
          <Users className="size-4" aria-hidden />
          {users.length} {dict.admin.users.userLabel}
        </p>
      </div>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {dict.admin.users.subtitle}
      </p>

      <div className="mt-8">
        {!result.ok ? (
          <p
            role="alert"
            className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
          >
            {result.error}
          </p>
        ) : (
          <AdminUsersTable
            dict={dict}
            lang={lang}
            initialUsers={users}
            currentUserId={session?.user.id ?? ""}
          />
        )}
      </div>
    </div>
  );
}
