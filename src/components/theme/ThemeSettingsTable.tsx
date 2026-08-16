"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CheckCircle2, ScanSearch, TriangleAlert } from "lucide-react";

import { setActiveTheme } from "@/app/actions/theme-actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getLocalizedText } from "@/lib/i18n-utils";
import { validateThemeSettingsPairs } from "@/lib/theme-engine";
import { cn } from "@/lib/utils";
import type { ThemeSettingsConfig } from "@/db/schema/theme-settings";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

type ThemeSettingsRow = {
  id: number;
  themeKey: string;
  isActive: boolean;
  config: ThemeSettingsConfig;
};

/**
 * All `theme_settings` rows in one table — name, key, active state and a live
 * WCAG 2.1 AA status per theme. The "check all" button runs the contrast
 * validation across every theme at once and filters the table to the failing
 * ones (with their pairs listed), instead of opening each theme individually.
 * Each row also carries a one-click "activate" action (`setActiveTheme`).
 */
export function ThemeSettingsTable({
  rows,
  dict,
  lang,
}: {
  rows: ThemeSettingsRow[];
  dict: Dictionary;
  lang: Locale;
}) {
  const t = dict.admin.themeSettings;
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [checked, setChecked] = useState(false);
  const [onlyFailures, setOnlyFailures] = useState(false);

  const withFailures = rows.map((row) => ({
    ...row,
    failures: validateThemeSettingsPairs(row.config),
  }));
  const failing = withFailures.filter((row) => row.failures.length > 0);
  const visible = onlyFailures ? failing : withFailures;

  function handleCheck() {
    if (!checked) {
      setChecked(true);
      setOnlyFailures(failing.length > 0);
      return;
    }
    setOnlyFailures((current) => !current);
  }

  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ScanSearch className="size-4 text-gold" aria-hidden />
          {t.title}
        </CardTitle>
        <CardDescription>{t.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCheck}
            className="rounded-full"
          >
            <ScanSearch data-icon="inline-start" aria-hidden />
            {!checked
              ? t.checkAllLabel
              : onlyFailures
                ? t.showAllLabel
                : t.showFailuresLabel}
          </Button>
          {checked && failing.length === 0 && (
            <p className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-4" aria-hidden />
              {t.allPassLabel}
            </p>
          )}
          {checked && failing.length > 0 && (
            <p className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-600 dark:text-amber-400">
              <TriangleAlert className="size-4" aria-hidden />
              {t.failCountLabel.replace("{count}", String(failing.length))}
            </p>
          )}
        </div>

        {rows.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">{t.emptyLabel}</p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-xl border border-border/70">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-border/70 bg-muted/40 text-xs text-muted-foreground">
                  <th className="px-4 py-2.5 font-semibold">{t.nameCol}</th>
                  <th className="px-4 py-2.5 font-semibold">{t.keyCol}</th>
                  <th className="px-4 py-2.5 font-semibold">{t.statusCol}</th>
                  <th className="px-4 py-2.5 font-semibold">{t.contrastCol}</th>
                  <th className="px-4 py-2.5 font-semibold">{t.actionCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {visible.map((row) => (
                  <tr
                    key={row.id}
                    className={cn(
                      "transition-colors",
                      row.failures.length > 0 &&
                        (onlyFailures
                          ? "bg-amber-500/[0.06]"
                          : "hover:bg-muted/40"),
                    )}
                  >
                    <td className="px-4 py-3 font-medium text-foreground">
                      {getLocalizedText(row.config.themeName, lang)}
                    </td>
                    <td className="px-4 py-3">
                      <code className="font-mono text-xs text-muted-foreground">
                        {row.themeKey}
                      </code>
                    </td>
                    <td className="px-4 py-3">
                      {row.isActive ? (
                        <Badge
                          variant="default"
                          className="bg-emerald-600/90 text-white"
                        >
                          {t.activeLabel}
                        </Badge>
                      ) : (
                        <Badge variant="outline">{t.inactiveLabel}</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {row.failures.length === 0 ? (
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="size-3.5" aria-hidden />
                          {t.passLabel}
                        </span>
                      ) : (
                        <div>
                          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-600 dark:text-amber-400">
                            <TriangleAlert className="size-3.5" aria-hidden />
                            {t.failLabel.replace(
                              "{count}",
                              String(row.failures.length),
                            )}
                          </span>
                          <ul className="mt-1 space-y-0.5">
                            {row.failures.map((failure) => (
                              <li
                                key={`${failure.mode}:${failure.fg}:${failure.bg}`}
                                className="font-mono text-[11px] text-muted-foreground"
                              >
                                {failure.mode}: {failure.fg} vs {failure.bg} ={" "}
                                {failure.ratio.toFixed(2)}:1
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={row.isActive || pending}
                        onClick={() =>
                          startTransition(async () => {
                            const result = await setActiveTheme(row.themeKey);
                            if (result.ok) router.refresh();
                          })
                        }
                        className="rounded-full"
                      >
                        {pending && !row.isActive
                          ? t.activatingLabel
                          : row.isActive
                            ? t.activeLabel
                            : t.activateLabel}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
