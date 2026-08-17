"use client";

import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";

/**
 * Right-aligned actions for the admin breadcrumb bars (mobile + desktop):
 * the Thai/English language switcher and the light/dark theme toggle. These
 * live in the top bar — the sidebar header stays logo-only.
 */
export function AdminTopBarActions({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  return (
    <div className="ml-auto flex shrink-0 items-center gap-1.5 print:hidden">
      <LanguageSwitcher currentLang={lang} dict={dict} />
      <ThemeToggle dict={dict} variant="default" />
    </div>
  );
}
