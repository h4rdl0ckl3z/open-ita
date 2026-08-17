"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Crosshair,
  Download,
  Eye,
  EyeOff,
  RotateCcw,
  Save,
  TriangleAlert,
  Upload,
} from "lucide-react";

import { saveTheme } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { getLocalizedText } from "@/lib/i18n-utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FONT_OPTIONS } from "@/lib/font-options";
import { Textarea } from "@/components/ui/textarea";
import {
  parseColor,
  parseShadcnThemeCss,
  themeToShadcnCss,
  tokensToCss,
  validateThemePairs,
} from "@/lib/theme-engine";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";
import type {
  BodyFontId,
  HeadingFontId,
  HeroStyle,
  ShapePreset,
  ThemeConfig,
  ThemePreset,
} from "@/types/open-ita";

/** The palette keys exposed as color pickers (the rest follow from presets). */
const PALETTE_KEYS = [
  "primary",
  "accent",
  "gold",
  "background",
  "foreground",
  "navy",
] as const;
type EditableColorKey = (typeof PALETTE_KEYS)[number];

const SHAPE_OPTIONS: ShapePreset[] = ["sharp", "rounded"];
const HERO_OPTIONS: HeroStyle[] = [
  "gov-slider",
  "search-centric",
  "executive-split",
];

const CHIP_BASE =
  "h-9 shrink-0 cursor-pointer rounded-full px-4 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-1 focus-visible:outline-none";
const CHIP_ACTIVE = "bg-primary text-primary-foreground shadow-sm";
const CHIP_IDLE =
  "border border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground";

const SELECT_CLASS =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:border-input dark:bg-input/30";

/** Token value (hex or oklch) → `#rrggbb` for native color inputs. */
function toHex(color: string): string {
  const rgb = parseColor(color);
  if (!rgb) return "#000000";
  const to = (c: number) =>
    Math.round(Math.max(0, Math.min(1, c)) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${to(rgb.r)}${to(rgb.g)}${to(rgb.b)}`;
}

/**
 * Theme Engine editor (Phase 3). Holds a draft `ThemeConfig` in state and
 * re-tints the entire page in real time by rendering `<style>` with the
 * draft tokens (same `html:root` selectors as the layout, later in the DOM
 * so they win — the page itself IS the live preview). Save goes through the
 * `saveTheme` server action (demo publish → rebuild to apply).
 */
export function ThemeEditor({
  dict,
  lang,
  initialTheme,
  presets,
}: {
  dict: Dictionary;
  lang: Locale;
  initialTheme: ThemeConfig;
  presets: ThemePreset[];
}) {
  const t = dict.admin.themeEditor;
  const [draft, setDraft] = useState<ThemeConfig>(initialTheme);
  const [saving, setSaving] = useState(false);
  const [importCss, setImportCss] = useState("");
  const [importMsg, setImportMsg] = useState<{
    kind: "ok" | "error";
    text: string;
  } | null>(null);
  const [exportCopied, setExportCopied] = useState(false);
  const [result, setResult] = useState<{
    kind: "saved" | "error";
    message: string;
  } | null>(null);

  // Structured failures — each one maps back to the palette control that
  // must be fixed (mode + token key), so the list can jump to the color.
  const contrastFailures = validateThemePairs(draft);

  function setColor(
    mode: "light" | "dark",
    key: EditableColorKey,
    value: string,
  ) {
    setDraft((current) => ({
      ...current,
      tokens: {
        ...current.tokens,
        palette: {
          ...current.tokens.palette,
          [mode]: { ...current.tokens.palette[mode], [key]: value },
        },
      },
    }));
  }

  function setTokens(updater: (tokens: ThemeConfig["tokens"]) => ThemeConfig["tokens"]) {
    setDraft((current) => ({ ...current, tokens: updater(current.tokens) }));
  }

  /** Scrolls to the color control driving a failing pair and flashes it. */
  function focusColorControl(mode: string, tokenKey: string) {
    const input = document.querySelector<HTMLInputElement>(
      `input[aria-label="${mode} ${tokenKey}"]`,
    );
    if (!input) return;
    input.scrollIntoView({ behavior: "smooth", block: "center" });
    const field = input.closest("label");
    if (!field) return;
    field.classList.add("rounded-lg", "ring-2", "ring-destructive");
    window.setTimeout(() => {
      field.classList.remove("rounded-lg", "ring-2", "ring-destructive");
    }, 2200);
  }

  function applyPreset(preset: ThemePreset) {
    setResult(null);
    setDraft((current) => ({
      ...current,
      orgType: preset.orgType,
      tokens: preset.tokens,
      // Corporate presets carry a default hero + section stack (Phase 4);
      // gov presets keep the current homepage layout.
      layout: preset.layout ?? current.layout,
    }));
  }

  /** Import a tweakcn / shadcn CSS paste into the draft (light + dark). */
  function handleImport() {
    const parsed = parseShadcnThemeCss(importCss);
    if (!parsed) {
      setImportMsg({
        kind: "error",
        text: t.importInvalid,
      });
      return;
    }
    const appliedLight = Object.keys(parsed.light).length > 0;
    const appliedDark = Object.keys(parsed.dark).length > 0;
    setResult(null);
    setDraft((current) => ({
      ...current,
      tokens: {
        ...current.tokens,
        palette: {
          light: appliedLight
            ? { ...current.tokens.palette.light, ...parsed.light }
            : current.tokens.palette.light,
          dark: appliedDark
            ? { ...current.tokens.palette.dark, ...parsed.dark }
            : current.tokens.palette.dark,
        },
      },
    }));
    setImportMsg({
      kind: "ok",
      text: t.importApplied.replace(
        "{n}",
        String(Object.keys(parsed.light).length + Object.keys(parsed.dark).length),
      ),
    });
  }

  /** Copy the current theme as shadcn CSS variables for tweakcn/shadcn. */
  async function handleExport() {
    try {
      await navigator.clipboard.writeText(themeToShadcnCss(draft));
      setExportCopied(true);
      window.setTimeout(() => setExportCopied(false), 2200);
    } catch {
      setImportMsg({ kind: "error", text: t.exportFailed });
    }
  }

  function moveSection(index: number, delta: -1 | 1) {
    setDraft((current) => {
      const sections = [...current.layout.sections].sort(
        (a, b) => a.order - b.order,
      );
      const target = index + delta;
      if (target < 0 || target >= sections.length) return current;
      [sections[index], sections[target]] = [sections[target], sections[index]];
      return {
        ...current,
        layout: {
          ...current.layout,
          sections: sections.map((section, i) => ({
            ...section,
            order: i + 1,
          })),
        },
      };
    });
  }

  function toggleVisible(index: number) {
    setDraft((current) => {
      const sections = [...current.layout.sections]
        .sort((a, b) => a.order - b.order)
        .map((section, i) =>
          i === index ? { ...section, visible: !section.visible } : section,
        );
      return { ...current, layout: { ...current.layout, sections } };
    });
  }

  async function handleSave(force = false) {
    setSaving(true);
    setResult(null);
    const response = await saveTheme({ theme: draft, force });
    setSaving(false);
    if (response.ok) {
      setDraft((current) => ({ ...current, version: response.version ?? current.version }));
      setResult({
        kind: "saved",
        message: t.savedLabel.replace("{version}", String(response.version)),
      });
    } else {
      const detail = response.errors?.join(" · ");
      setResult({
        kind: "error",
        message: detail || t.saveErrorLabel,
      });
    }
  }

  const sectionLabel = (type: string) =>
    (t.sectionLabels as Record<string, string>)[type] ?? type;
  const heroLabel = (style: string) =>
    (t.heroLabels as Record<string, string>)[style] ?? style;

  const sections = [...draft.layout.sections].sort((a, b) => a.order - b.order);

  return (
    <>
      {/* Live preview: draft tokens win over the published ones (same
          specificity, later in the DOM). The whole page re-tints. */}
      <style id="theme-preview-tokens">{tokensToCss(draft)}</style>

      <p className="mt-8 rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-xs leading-relaxed text-gold-foreground dark:text-gold">
        {t.demoNotice}
      </p>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        {/* Presets */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-gold" aria-hidden />
              {t.presetsLabel}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2">
            {presets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={cn(
                  CHIP_BASE,
                  "h-auto min-h-9 justify-start rounded-xl px-3 py-2 text-left",
                  draft.tokens === preset.tokens ? CHIP_ACTIVE : CHIP_IDLE,
                )}
              >
                <span className="block text-xs font-semibold">
                  {getLocalizedText(preset.label, lang)}
                </span>
                <span className="mt-0.5 block text-[11px] font-normal opacity-70">
                  {preset.orgType === "government" ? "Gov" : "Corporate"} · {preset.tokens.fontFamily}
                </span>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Import / export community themes (tweakcn / shadcn) */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="size-4 text-gold" aria-hidden />
              {t.importExportLabel}
            </CardTitle>
            <CardDescription>{t.importExportHint}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-foreground">
                  {t.importLabel}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleExport}
                >
                  {exportCopied ? (
                    <Check className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden />
                  ) : (
                    <ClipboardCopy className="size-4" aria-hidden />
                  )}
                  {exportCopied ? t.exportCopied : t.exportLabel}
                </Button>
              </div>
              <Textarea
                aria-label={t.importLabel}
                value={importCss}
                onChange={(event) => setImportCss(event.target.value)}
                placeholder={t.importPlaceholder}
                rows={7}
                className="font-mono text-xs"
              />
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  onClick={handleImport}
                  disabled={!importCss.trim()}
                >
                  <Download className="size-4" aria-hidden />
                  {t.importApply}
                </Button>
                {importMsg && (
                  <span
                    className={
                      importMsg.kind === "ok"
                        ? "text-xs font-medium text-emerald-600 dark:text-emerald-400"
                        : "text-xs font-medium text-destructive"
                    }
                  >
                    {importMsg.text}
                  </span>
                )}
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-sm font-medium text-foreground">
                {t.importSourcesLabel}
              </p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a
                    href="https://tweakcn.com/community"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline-offset-4 hover:underline"
                  >
                    tweakcn.com/community
                  </a>{" "}
                  {t.importSourceTweakcn}
                </li>
                <li>
                  <a
                    href="https://ui.shadcn.com/themes"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline-offset-4 hover:underline"
                  >
                    ui.shadcn.com/themes
                  </a>{" "}
                  {t.importSourceShadcn}
                </li>
              </ul>
              <p className="text-xs text-muted-foreground">{t.importHint}</p>
            </div>
          </CardContent>
        </Card>

        {/* Shape + fonts + hero */}
        <Card>
          <CardHeader>
            <CardTitle>{t.shapeLabel}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {SHAPE_OPTIONS.map((shape) => (
              <button
                key={shape}
                type="button"
                onClick={() => setTokens((tokens) => ({ ...tokens, shape }))}
                aria-pressed={draft.tokens.shape === shape}
                className={cn(
                  CHIP_BASE,
                  draft.tokens.shape === shape ? CHIP_ACTIVE : CHIP_IDLE,
                )}
              >
                {shape === "sharp" ? t.shapeSharp : t.shapeRounded}
              </button>
            ))}
          </CardContent>

          <CardHeader>
            <CardTitle>{t.heroLabel}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {HERO_OPTIONS.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    layout: { ...current.layout, heroStyle: style },
                  }))
                }
                aria-pressed={draft.layout.heroStyle === style}
                className={cn(
                  CHIP_BASE,
                  draft.layout.heroStyle === style ? CHIP_ACTIVE : CHIP_IDLE,
                )}
              >
                {heroLabel(style)}
              </button>
            ))}
          </CardContent>

          <CardHeader>
            <CardTitle>{t.bodyFontLabel}</CardTitle>
          </CardHeader>
          <CardContent>
            <select
              value={draft.tokens.fontFamily}
              onChange={(event) =>
                setTokens((tokens) => ({
                  ...tokens,
                  fontFamily: event.target.value as BodyFontId,
                }))
              }
              className={SELECT_CLASS}
            >
              {FONT_OPTIONS.filter((font) => font.id !== "noto-serif").map((font) => (
                <option key={font.id} value={font.id}>
                  {font.family}
                </option>
              ))}
            </select>
          </CardContent>

          <CardHeader>
            <CardTitle>{t.headingFontLabel}</CardTitle>
          </CardHeader>
          <CardContent>
            <select
              value={draft.tokens.fontHeading}
              onChange={(event) =>
                setTokens((tokens) => ({
                  ...tokens,
                  fontHeading: event.target.value as HeadingFontId,
                }))
              }
              className={SELECT_CLASS}
            >
              {FONT_OPTIONS.filter((font) => font.id !== "noto-sans").map((font) => (
                <option key={font.id} value={font.id}>
                  {font.family}
                </option>
              ))}
            </select>
          </CardContent>
        </Card>

        {/* Palette */}
        <Card>
          <CardHeader>
            <CardTitle>{t.paletteLabel}</CardTitle>
            <CardDescription>{t.subtitle}</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="light">
              <TabsList>
                <TabsTrigger value="light">{t.lightLabel}</TabsTrigger>
                <TabsTrigger value="dark">{t.darkLabel}</TabsTrigger>
              </TabsList>
              {(["light", "dark"] as const).map((mode) => (
                <TabsContent key={mode} value={mode} className="pt-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    {PALETTE_KEYS.map((key) => {
                      const palette = draft.tokens.palette[mode];
                      return (
                        <label key={key} className="block">
                          <span className="mb-1 flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
                            <span className="capitalize">{key}</span>
                            <code className="font-mono text-[10px]">
                              {palette[key]}
                            </code>
                          </span>
                          <Input
                            type="color"
                            value={toHex(palette[key])}
                            onChange={(event) =>
                              setColor(mode, key, event.target.value)
                            }
                            aria-label={`${mode} ${key}`}
                            className="h-9 cursor-pointer p-1"
                          />
                        </label>
                      );
                    })}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>

        {/* Sections */}
        <Card>
          <CardHeader>
            <CardTitle>{t.sectionsLabel}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border/70">
              {sections.map((section, index) => (
                <li
                  key={section.id}
                  className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-[11px] font-semibold text-muted-foreground">
                    {index + 1}
                  </span>
                  <span
                    className={cn(
                      "min-w-0 flex-1 text-sm font-medium",
                      section.visible
                        ? "text-foreground"
                        : "text-muted-foreground line-through",
                    )}
                  >
                    {sectionLabel(section.type)}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleVisible(index)}
                    aria-pressed={section.visible}
                    aria-label={`${t.visibleLabel}: ${sectionLabel(section.type)}`}
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                      section.visible
                        ? "border-primary/30 bg-primary/10 text-primary hover:bg-primary/20"
                        : "border-border bg-card text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {section.visible ? (
                      <Eye className="size-4" aria-hidden />
                    ) : (
                      <EyeOff className="size-4" aria-hidden />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(index, -1)}
                    disabled={index === 0}
                    aria-label={t.moveUpLabel}
                    className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-40"
                  >
                    <ArrowUp className="size-4" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(index, 1)}
                    disabled={index === sections.length - 1}
                    aria-label={t.moveDownLabel}
                    className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-40"
                  >
                    <ArrowDown className="size-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Contrast + actions */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TriangleAlert className="size-4 text-gold" aria-hidden />
            {t.contrastLabel}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {contrastFailures.length === 0 ? (
            <p className="inline-flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-4" aria-hidden />
              {t.contrastPass}
            </p>
          ) : (
            <>
              <p className="text-sm font-medium text-destructive">
                {t.contrastFail}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t.saveBlockedHint}
              </p>
              <ul className="mt-2 space-y-1">
                {contrastFailures.map((failure) => {
                  const label = `${failure.mode}: ${failure.fg} vs ${failure.bg} = ${failure.ratio.toFixed(2)}:1 (needs ≥ 4.5)`;
                  return (
                    <li key={label}>
                      <button
                        type="button"
                        onClick={() =>
                          focusColorControl(failure.mode, failure.fg)
                        }
                        title={t.contrastFixHint}
                        className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 font-mono text-xs text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-destructive"
                      >
                        <Crosshair className="size-3 shrink-0" aria-hidden />
                        {label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              type="button"
              size="lg"
              onClick={() => void handleSave(false)}
              disabled={saving || contrastFailures.length > 0}
              title={
                contrastFailures.length > 0 ? t.saveBlockedTitle : undefined
              }
              className="h-11 rounded-full bg-gold px-6 text-navy shadow-lg shadow-gold/20 hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save data-icon="inline-start" aria-hidden />
              {saving ? t.savingLabel : t.saveLabel}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={() => {
                setDraft(initialTheme);
                setResult(null);
              }}
              className="h-11 rounded-full text-muted-foreground"
            >
              <RotateCcw data-icon="inline-start" aria-hidden />
              {t.resetLabel}
            </Button>
          </div>

          {result && (
            <p
              role="status"
              className={cn(
                "mt-4 text-sm font-medium",
                result.kind === "saved"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-destructive",
              )}
            >
              {result.message}
            </p>
          )}
        </CardContent>
      </Card>
    </>
  );
}
