import { redirect } from "next/navigation";

import { AdminSignOut } from "@/components/auth/AdminSignOut";
import { getDictionary, getLocale } from "@/i18n/request";
import { getAdminSession } from "@/lib/auth-guard";
import { siteUrl } from "@/lib/nav-url";

/**
 * Admin section guard. Every route under /[lang]/admin (theme editor, site
 * settings) is wrapped by this layout — visitors without an admin session are
 * redirected to the sign-in page. The locale comes from the i18n layer
 * (server-only), matching the rest of the app. Also renders the sign-out
 * control so admins can end their session.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [currentLang, dict] = await Promise.all([
    getLocale(),
    getDictionary(),
  ]);
  const session = await getAdminSession();
  if (!session) {
    // Send the visitor back to where they came from after signing in.
    redirect(
      `${siteUrl("/auth/sign-in", currentLang)}?redirectTo=${encodeURIComponent(
        siteUrl("/admin", currentLang)
      )}`
    );
  }

  return (
    <div className="min-h-dvh bg-background">
      <AdminSignOut dict={dict} />
      {children}
    </div>
  );
}
