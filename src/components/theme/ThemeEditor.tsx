"use client";

import { useCallback, useRef, useState } from "react";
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
  Redo,
  RotateCcw,
  Save,
  TriangleAlert,
  Undo,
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
  ThemePalette,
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

/** Oklch luminance helper (approximate, for deriveColors). */
function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const rgb = parseColor(hex);
  if (!rgb) return { h: 0, s: 0, l: 50 };
  const r = rgb.r, g = rgb.g, b = rgb.b;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToHex(h: number, s: number, l: number): string {
  const sat = s / 100, light = l / 100;
  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = light - c / 2;
  let rgb: [number, number, number] = [0, 0, 0];
  if (h < 60) rgb = [c, x, 0];
  else if (h < 120) rgb = [x, c, 0];
  else if (h < 180) rgb = [0, c, x];
  else if (h < 240) rgb = [0, x, c];
  else if (h < 300) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${rgb.map(toHex).join("")}`;
}

/**
 * Auto-generate secondary, secondaryForeground, mutedForeground from primary.
 * Returns a partial ThemePalette with the derived keys.
 */
function deriveColors(
  primary: string,
  _current: ThemePalette,
): Pick<ThemePalette, "secondary" | "secondaryForeground" | "mutedForeground"> {
  const hsl = hexToHsl(primary);
  // Secondary: desaturated, very light version of primary
  const secondary = hslToHex(hsl.h, Math.max(8, Math.round(hsl.s * 0.15)), 95);
  // SecondaryForeground: dark version of primary hue
  const secondaryForeground = hslToHex(hsl.h, Math.min(60, Math.round(hsl.s * 0.6)), 25);
  // MutedForeground: medium-light neutral of primary hue
  const mutedForeground = hslToHex(hsl.h, Math.min(30, Math.round(hsl.s * 0.3)), 50);
  return { secondary, secondaryForeground, mutedForeground };
}

/** Thai sample text for font previews. */
const THAI_SAMPLE = "กาก้า ปปปป สุขสวัสดิ์";
const THAI_HEADING_SAMPLE = "ข่าวสารภาครัฐ";

/* ==========================================================================
   Undo / Redo History
   ========================================================================== */

const MAX_HISTORY = 50;

function useThemeHistory(initial: ThemeConfig) {
  const [past, setPast] = useState<ThemeConfig[]>([]);
  const [present, setPresent] = useState<ThemeConfig>(initial);
  const [future, setFuture] = useState<ThemeConfig[]>([]);

  const push = useCallback(
    (updater: (current: ThemeConfig) => ThemeConfig) => {
      setPast((prev) => {
        const next = [...prev, present];
        if (next.length > MAX_HISTORY) next.shift();
        return next;
      });
      setPresent(updater);
      setFuture([]);
    },
    [present],
  );

  const undo = useCallback(() => {
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    setPast((p) => p.slice(0, -1));
    setFuture((f) => [present, ...f]);
    setPresent(prev);
  }, [past, present]);

  const redo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setPast((p) => [...p, present]);
    setPresent(next);
  }, [future, present]);

  const reset = useCallback(
    (to: ThemeConfig) => {
      setPast([]);
      setPresent(to);
      setFuture([]);
    },
    [],
  );

  return { present, push, undo, redo, reset, canUndo: past.length > 0, canRedo: future.length > 0 };
}

/* ==========================================================================
   Font Picker (with Thai preview)
   ========================================================================== */

function FontPicker({
  label,
  value,
  options,
  sampleText,
  onChange,
}: {
  label: string;
  value: string;
  options: { id: string; family: string; variable: string }[];
  sampleText: string;
  onChange: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  const selected = options.find((o) => o.id === value);

  return (
    <div className="relative" ref={ref}>
      <p className="mb-1.5 text-sm font-medium text-foreground">{label}</p>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex h-10 w-full items-center justify-between rounded-lg border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:border-input dark:bg-input/30"
      >
        <span className="truncate">
          {selected?.family ?? value}
        </span>
        <svg
          className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-xl border border-border bg-card shadow-lg">
          {options.map((font) => (
            <button
              key={font.id}
              type="button"
              onClick={() => {
                onChange(font.id);
                setOpen(false);
              }}
              className={cn(
                "flex w-full flex-col items-start px-3 py-2.5 text-left transition-colors hover:bg-accent/50 first:rounded-t-xl last:rounded-b-xl",
                font.id === value && "bg-primary/5",
              )}
            >
              <span className="text-xs font-medium text-muted-foreground">{font.family}</span>
              <span
                className="mt-0.5 text-base leading-snug text-foreground"
                style={{ fontFamily: `var(${font.variable}), sans-serif` }}
              >
                {sampleText}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   Color Picker with Hex Input
   ========================================================================== */

function ColorField({
  label,
  mode,
  tokenKey,
  value,
  onChange,
}: {
  label: string;
  mode: "light" | "dark";
  tokenKey: string;
  value: string;
  onChange: (hex: string) => void;
}) {
  const hex = toHex(value);
  const [localHex, setLocalHex] = useState(hex);

  // Sync when external value changes
  const prevValueRef = useRef(value);
  // eslint-disable-next-line react-hooks/refs
  if (prevValueRef.current !== value) {
    // eslint-disable-next-line react-hooks/refs
    prevValueRef.current = value;
    setLocalHex(toHex(value));
  }

  function handleHexChange(raw: string) {
    const cleaned = raw.replace(/[^0-9a-fA-F#]/g, "");
    setLocalHex(cleaned);
    if (/^#[0-9a-fA-F]{6}$/.test(cleaned)) {
      onChange(cleaned);
    }
  }

  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
        <span className="capitalize">{label}</span>
      </span>
      <div className="flex items-center gap-2">
        <Input
          type="color"
          value={hex}
          onChange={(event) => {
            onChange(event.target.value);
            setLocalHex(event.target.value);
          }}
          aria-label={`${mode} ${tokenKey}`}
          className="h-9 w-12 shrink-0 cursor-pointer p-1"
        />
        <Input
          type="text"
          value={localHex}
          onChange={(event) => handleHexChange(event.target.value)}
          onBlur={() => setLocalHex(toHex(value))}
          aria-label={`${mode} ${tokenKey} hex`}
          className="h-9 flex-1 font-mono text-xs"
          maxLength={7}
        />
      </div>
    </label>
  );
}

/* ==========================================================================
   Mini Theme Preview Card
   ========================================================================== */

function ThemePreviewCard({ theme }: { theme: ThemeConfig }) {
  const { palette } = theme.tokens;
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Live Preview
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {/* Mini navbar */}
        <div
          className="flex items-center gap-2 px-4 py-2.5"
          style={{ backgroundColor: palette.light.primary }}
        >
          <div className="size-4 rounded-sm" style={{ backgroundColor: palette.light.gold }} />
          <span
            className="text-xs font-bold"
            style={{ color: palette.light.primaryForeground }}
          >
            อบต. ตัวอย่าง
          </span>
        </div>
        {/* Mini hero */}
        <div
          className="px-4 py-5"
          style={{ backgroundColor: palette.light.background }}
        >
          <div
            className="mb-2 h-2 w-3/4 rounded-full"
            style={{ backgroundColor: palette.light.foreground, opacity: 0.8 }}
          />
          <div
            className="mb-3 h-1.5 w-1/2 rounded-full"
            style={{ backgroundColor: palette.light.mutedForeground, opacity: 0.5 }}
          />
          <div
            className="inline-block rounded-md px-3 py-1.5 text-[10px] font-bold"
            style={{
              backgroundColor: palette.light.gold,
              color: palette.light.goldForeground,
            }}
          >
            ดูรายละเอียด
          </div>
        </div>
        {/* Mini content rows */}
        <div className="space-y-2 px-4 py-3" style={{ backgroundColor: palette.light.background }}>
          {[0.9, 0.7, 0.8].map((w, i) => (
            <div key={i} className="flex items-center gap-2">
              <div
                className="size-5 shrink-0 rounded"
                style={{
                  backgroundColor: i === 0 ? palette.light.primary : palette.light.accent,
                  opacity: 0.8,
                }}
              />
              <div
                className="h-1.5 rounded-full"
                style={{
                  width: `${w * 100}%`,
                  backgroundColor: palette.light.foreground,
                  opacity: 0.15,
                }}
              />
            </div>
          ))}
        </div>
        {/* Mini footer */}
        <div
          className="flex items-center justify-between px-4 py-2"
          style={{ backgroundColor: palette.light.navy }}
        >
          <span className="text-[9px] font-medium" style={{ color: palette.light.goldForeground }}>
            © 2568 อบต. ตัวอย่าง
          </span>
          <div className="flex gap-1">
            {["#ffffff30", "#ffffff30", "#ffffff30"].map((c, i) => (
              <div key={i} className="size-2.5 rounded-full" style={{ backgroundColor: c }} />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ==========================================================================
   Main ThemeEditor Component
   ========================================================================== */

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
  const {
    present: draft,
    push,
    undo,
    redo,
    reset,
    canUndo,
    canRedo,
  } = useThemeHistory(initialTheme);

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
  const [autoDerive, setAutoDerive] = useState(true);

  // Structured failures — each one maps back to the palette control that
  // must be fixed (mode + token key), so the list can jump to the color.
  const contrastFailures = validateThemePairs(draft);

  function setColor(
    mode: "light" | "dark",
    key: EditableColorKey,
    value: string,
  ) {
    push((current) => ({
      ...current,
      tokens: {
        ...current.tokens,
        palette: {
          ...current.tokens.palette,
          [mode]: {
            ...current.tokens.palette[mode],
            [key]: value,
            // Auto-generate derived colors when primary changes
            ...(autoDerive && key === "primary"
              ? deriveColors(value, current.tokens.palette[mode])
              : {}),
          },
        },
      },
    }));
  }

  function setTokens(updater: (tokens: ThemeConfig["tokens"]) => ThemeConfig["tokens"]) {
    push((current) => ({ ...current, tokens: updater(current.tokens) }));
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
    push((current) => ({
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
    push((current) => ({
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
    push((current) => {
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
    push((current) => {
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
      push((current) => ({ ...current, version: response.version ?? current.version }));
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

  // Keyboard shortcuts: Ctrl+Z / Ctrl+Shift+Z
  function handleKeyDown(e: React.KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === "z") {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
    }
  }

  const sectionLabel = (type: string) =>
    (t.sectionLabels as Record<string, string>)[type] ?? type;
  const heroLabel = (style: string) =>
    (t.heroLabels as Record<string, string>)[style] ?? style;

  const sections = [...draft.layout.sections].sort((a, b) => a.order - b.order);

  // Font options filtered per role
  const bodyFontOptions = FONT_OPTIONS.filter((f) => f.id !== "noto-serif");
  const headingFontOptions = FONT_OPTIONS.filter((f) => f.id !== "noto-sans");

  return (
    <div onKeyDown={handleKeyDown} tabIndex={-1}>
      {/* Live preview: draft tokens win over the published ones (same
          specificity, later in the DOM). The whole page re-tints. */}
      <style id="theme-preview-tokens">{tokensToCss(draft)}</style>

      <p className="mt-8 rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-xs leading-relaxed text-gold-foreground dark:text-gold">
        {t.demoNotice}
      </p>

      {/* Undo / Redo bar */}
      <div className="mt-4 flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={undo}
          disabled={!canUndo}
          title={`${t.undoLabel} (Ctrl+Z)`}
          className="h-8 gap-1.5 px-2.5 text-xs"
        >
          <Undo className="size-3.5" aria-hidden />
          {t.undoLabel}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={redo}
          disabled={!canRedo}
          title={`${t.redoLabel} (Ctrl+Shift+Z)`}
          className="h-8 gap-1.5 px-2.5 text-xs"
        >
          <Redo className="size-3.5" aria-hidden />
          {t.redoLabel}
        </Button>
        <span className="ml-2 text-[11px] text-muted-foreground">
          {t.historyHint}
        </span>
      </div>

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

        {/* Theme Preview Card */}
        <ThemePreviewCard theme={draft} />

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
                  push((current) => ({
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

          {/* Font pickers with Thai preview */}
          <CardContent className="pt-2">
            <FontPicker
              label={t.bodyFontLabel}
              value={draft.tokens.fontFamily}
              options={bodyFontOptions}
              sampleText={THAI_SAMPLE}
              onChange={(id) =>
                setTokens((tokens) => ({
                  ...tokens,
                  fontFamily: id as BodyFontId,
                }))
              }
            />
          </CardContent>

          <CardContent className="pt-0">
            <FontPicker
              label={t.headingFontLabel}
              value={draft.tokens.fontHeading}
              options={headingFontOptions}
              sampleText={THAI_HEADING_SAMPLE}
              onChange={(id) =>
                setTokens((tokens) => ({
                  ...tokens,
                  fontHeading: id as HeadingFontId,
                }))
              }
            />
          </CardContent>
        </Card>

        {/* Palette */}
        <Card>
          <CardHeader>
            <CardTitle>{t.paletteLabel}</CardTitle>
            <CardDescription>{t.subtitle}</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Auto-derive toggle */}
            <div className="mb-4 flex items-center gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={autoDerive}
                onClick={() => setAutoDerive(!autoDerive)}
                className={cn(
                  "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  autoDerive ? "bg-primary" : "bg-muted",
                )}
              >
                <span
                  className={cn(
                    "inline-block size-3.5 rounded-full bg-white shadow-sm transition-transform",
                    autoDerive ? "translate-x-4.5" : "translate-x-0.5",
                  )}
                />
              </button>
              <span className="text-xs text-muted-foreground">{t.autoDeriveLabel}</span>
            </div>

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
                        <ColorField
                          key={`${mode}-${key}`}
                          label={key}
                          mode={mode}
                          tokenKey={key}
                          value={palette[key]}
                          onChange={(hex) => setColor(mode, key, hex)}
                        />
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
                reset(initialTheme);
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
    </div>
  );
}
