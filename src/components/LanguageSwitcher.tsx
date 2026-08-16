"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { setLocaleCookie } from "@/lib/locale-cookie";
import { cn } from "@/lib/utils";
import { locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

export function LanguageSwitcher({
  currentLang,
  dict,
  variant = "default",
}: {
  currentLang: Locale;
  dict: Dictionary;
  variant?: "default" | "navy";
}) {
  const pathname = usePathname();

  // Keep the `lang` cookie in sync with the active locale — the Better Auth
  // i18n plugin reads it to return auth error messages in the same language
  // the user is browsing in (see src/lib/auth-i18n.ts).
  useEffect(() => {
    setLocaleCookie(currentLang);
  }, [currentLang]);

  function switchTo(next: Locale) {
    if (next === currentLang) return;
    const segments = pathname.split("/");
    segments[1] = next;
    // Hard navigation — a full page load on language switch. This avoids
    // client-side RSC navigation being aborted mid-flight during a cold
    // Turbopack compile (the dev-mode "enqueueModel" / "reading 'stack'"
    // stream crash), and is the standard pattern for bilingual sites.
    window.location.assign(segments.join("/") || `/${next}`);
  }

  return (
    <div
      role="group"
      aria-label={dict.language.label}
      className={cn(
        "inline-flex items-center rounded-full border p-0.5 text-xs font-semibold shadow-sm",
        variant === "navy"
          ? "border-white/20 bg-white/10"
          : "border-border bg-background",
      )}
    >
      {locales.map((locale) => (
        <button
          key={locale}
          type="button"
          onClick={() => switchTo(locale)}
          aria-pressed={locale === currentLang}
          className={cn(
            "rounded-full px-2.5 py-1 uppercase transition-colors duration-200",
            locale === currentLang
              ? "bg-primary text-primary-foreground shadow-sm"
              : variant === "navy"
                ? "text-white/80 hover:text-white"
                : "text-muted-foreground hover:text-foreground",
          )}
        >
          {locale === "th" ? dict.language.thai : dict.language.english}
        </button>
      ))}
    </div>
  );
}
