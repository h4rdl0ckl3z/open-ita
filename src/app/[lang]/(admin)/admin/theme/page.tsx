import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ThemeEditor } from "@/components/theme/ThemeEditor";
import { getDictionary, getLocale } from "@/i18n/request";
import { getOrgTheme, getThemePresets } from "@/lib/data-service";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin/theme",
    title: dict.admin.themeEditor.title,
    description: dict.admin.themeEditor.subtitle,
  });
}

/**
 * Theme Engine editor (Phase 3). Admin tooling — intentionally NOT linked from
 * the public nav and NOT listed in sitemap.xml; the admin layout guard
 * (src/app/[lang]/(admin)/admin/layout.tsx) requires a signed-in admin session.
 * The whole page is a live preview: the client editor re-tints it in real
 * time via a draft token stylesheet; saving publishes the org's `web_config`
 * row (theme-override.json fallback without a DB), which `getOrgTheme()`
 * picks up on the next static build.
 */
export default async function ThemeAdminPage() {
  const [dict, lang, theme, presets] = await Promise.all([
    getDictionary(),
    getLocale(),
    getOrgTheme(),
    getThemePresets(),
  ]);
  // In production (no theme query yet) the editor has nothing to edit.
  if (!theme) notFound();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {dict.admin.themeEditor.title}
      </p>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {dict.admin.themeEditor.title}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {dict.admin.themeEditor.subtitle}
      </p>
      <ThemeEditor
        dict={dict}
        lang={lang}
        initialTheme={theme}
        presets={presets}
      />
    </div>
  );
}
