import type { Metadata } from "next";

import { SidebarPrefsReset } from "@/components/admin/SidebarPrefsReset";
import { SiteSettingsEditor } from "@/components/settings/SiteSettingsEditor";
import { getDictionary, getLocale } from "@/i18n/request";
import { getSiteConfig } from "@/lib/data-service";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin/settings",
    title: dict.admin.siteSettings.title,
    description: dict.admin.siteSettings.subtitle,
  });
}

/**
 * Site settings editor (admin tooling) — mirror of the theme editor.
 * Intentionally NOT linked from the public nav / sitemap; the admin layout
 * guard (src/app/[lang]/(admin)/admin/layout.tsx) requires a signed-in admin session.
 * Saving goes through `saveSiteConfig` → `publishSiteConfig` onto
 * the webconfig `site_config` JSONB; the public site is SSG, so changes
 * apply on the next build.
 */
export default async function SiteSettingsAdminPage() {
  const [dict, siteConfig] = await Promise.all([
    getDictionary(),
    getSiteConfig(),
  ]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {dict.admin.siteSettings.title}
      </p>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {dict.admin.siteSettings.title}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {dict.admin.siteSettings.subtitle}
      </p>
      <SiteSettingsEditor dict={dict} initialConfig={siteConfig} />

      <div className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <SidebarPrefsReset dict={dict} />
      </div>
    </div>
  );
}
