import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ensureDemoAdmin } from "@/app/actions";
import { LoginForm } from "@/components/auth/LoginForm";
import { getDictionary, getLocale } from "@/i18n/request";
import { getAdminSession } from "@/lib/auth-guard";
import { navUrl, siteUrl } from "@/lib/nav-url";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "login",
    title: dict.admin.login.title,
    description: dict.admin.login.subtitle,
  });
}

/**
 * Admin sign-in page (intentionally outside /admin so the admin layout guard
 * can redirect here). If the visitor is already an admin, they are sent
 * straight to the admin section.
 */
export default async function AdminLoginPage() {
  // Demo mode (no DATABASE_URL): auth runs on the in-memory adapter, so the
  // seeded admin account does not exist — bootstrap it on demand (idempotent).
  await ensureDemoAdmin();

  const [dict, lang, session] = await Promise.all([
    getDictionary(),
    getLocale(),
    getAdminSession(),
  ]);

  // Admin routes are intentionally outside NAV_PATHS (not in the public
  // nav/sitemap) — build the URL through siteUrl() directly.
  if (session) redirect(siteUrl("/admin", lang));

  const t = dict.admin.login;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 py-12 sm:py-20">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {dict.admin.siteSettings.title}
      </p>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground">
        {t.title}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {t.subtitle}
      </p>

      <div className="mt-8">
        <LoginForm dict={dict} lang={lang} />
      </div>

      <Link
        href={navUrl("home", lang)}
        className="mt-6 inline-flex items-center justify-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        ← {t.backLabel}
      </Link>
    </div>
  );
}
