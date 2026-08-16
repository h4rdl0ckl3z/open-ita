import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2, TriangleAlert } from "lucide-react";

import { ThemeEditor } from "@/components/theme/ThemeEditor";
import { ThemeSettingsTable } from "@/components/theme/ThemeSettingsTable";
import { getDictionary, getLocale } from "@/i18n/request";
import {
  getActiveThemeSettings,
  getOrgTheme,
  getThemePresets,
  getThemeSettingsList,
} from "@/lib/data-service";
import { getLocalizedText } from "@/lib/i18n-utils";
import { buildMetadata } from "@/lib/seo";
import { validateThemeSettings } from "@/lib/theme-engine";
import { cn } from "@/lib/utils";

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
  const [dict, lang, theme, presets, activeSettings, themeList] =
    await Promise.all([
      getDictionary(),
      getLocale(),
      getOrgTheme(),
      getThemePresets(),
      getActiveThemeSettings(),
      getThemeSettingsList(),
    ]);
  // In production (no theme query yet) the editor has nothing to edit.
  if (!theme) notFound();

  // The active `theme_settings` row wins at render time, so surface its own
  // WCAG AA contrast result (light + dark palettes) above the editor.
  const settingsFailures = activeSettings
    ? validateThemeSettings(activeSettings)
    : [];
  const settingsThemeName = activeSettings
    ? getLocalizedText(activeSettings.themeName, lang)
    : "";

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

      {activeSettings && (
        <div
          role="status"
          className={cn(
            "mt-8 rounded-2xl border p-4",
            settingsFailures.length === 0
              ? "border-emerald-500/30 bg-emerald-500/[0.06]"
              : "border-amber-500/30 bg-amber-500/[0.06]",
          )}
        >
          <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
            {settingsFailures.length === 0 ? (
              <CheckCircle2
                className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                aria-hidden
              />
            ) : (
              <TriangleAlert
                className="size-4 shrink-0 text-amber-600 dark:text-amber-400"
                aria-hidden
              />
            )}
            {dict.admin.themeEditor.settingsContrastTitle}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {dict.admin.themeEditor.settingsContrastDesc.replace(
              "{theme}",
              settingsThemeName,
            )}
          </p>
          {settingsFailures.length === 0 ? (
            <p className="mt-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
              {dict.admin.themeEditor.settingsContrastPass}
            </p>
          ) : (
            <>
              <p className="mt-2 text-sm font-medium text-amber-700 dark:text-amber-300">
                {dict.admin.themeEditor.settingsContrastFail}
              </p>
              <ul className="mt-1.5 space-y-1">
                {settingsFailures.map((failure) => (
                  <li
                    key={failure}
                    className="font-mono text-xs text-muted-foreground"
                  >
                    {failure}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      <ThemeEditor
        dict={dict}
        lang={lang}
        initialTheme={theme}
        presets={presets}
      />

      {/* All switchable `theme_settings` themes with the batch AA check. */}
      <ThemeSettingsTable rows={themeList} dict={dict} lang={lang} />
    </div>
  );
}
