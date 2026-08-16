/**
 * OpenITA — Theme Engine (pure, framework-free).
 *
 * Converts a `ThemeConfig` (stored JSON / mock) into CSS custom properties
 * that override the design tokens in `src/app/globals.css`, plus a WCAG 2.1
 * contrast validator for the editor.
 *
 * Why `html:root`? The token stylesheet is injected into `<head>` by the root
 * layout, while `globals.css` defines the same variables on `:root`.
 * `html:root` (specificity 0,1,1) wins over `:root` (0,1,0) regardless of
 * stylesheet order, so there is no flash of the default theme.
 *
 * This module is intentionally free of runtime imports (only type imports)
 * so it can run in Node for checks and on the client for live preview.
 */

import type {
  BodyFontId,
  HeadingFontId,
  ShapePreset,
  ThemeConfig,
  ThemePalette,
} from "@/types/open-ita";
import type {
  ColorPalette,
  ComponentThemeConfig,
  ThemeSettingsConfig,
} from "@/db/schema/theme-settings";

/**
 * `--font-*` CSS var references for each selectable family. Keep in sync with
 * the `variable` fields in `src/lib/font-options.ts` / `src/lib/fonts.ts`.
 */
const FONT_CSS_VAR: Record<BodyFontId | HeadingFontId, string> = {
  "noto-sans": "var(--font-noto-sans-thai)",
  "noto-serif": "var(--font-noto-serif-thai)",
  sarabun: "var(--font-sarabun)",
  kanit: "var(--font-kanit)",
  prompt: "var(--font-prompt)",
};

/** Palette key → CSS custom property emitted by `tokensToCss`. */
export const THEME_TOKEN_PROPS: ReadonlyArray<readonly [keyof ThemePalette, string]> = [
  ["primary", "--primary"],
  ["primaryForeground", "--primary-foreground"],
  ["secondary", "--secondary"],
  ["secondaryForeground", "--secondary-foreground"],
  ["accent", "--accent"],
  ["accentForeground", "--accent-foreground"],
  ["background", "--background"],
  ["foreground", "--foreground"],
  ["mutedForeground", "--muted-foreground"],
  ["gold", "--gold"],
  ["goldForeground", "--gold-foreground"],
  ["navy", "--navy"],
];

/**
 * Global corner-radius mood → `--radius`. `rounded` maps to the current
 * default (0.75rem) so the stock theme renders pixel-identical to before the
 * engine existed; `sharp` maps to 0.25rem (Sharp & Formal, 0–4px range).
 */
export function shapeToRadius(shape: ShapePreset): string {
  return shape === "sharp" ? "0.25rem" : "0.75rem";
}

function paletteToCss(palette: ThemePalette): string {
  return THEME_TOKEN_PROPS.map(([key, prop]) => `${prop}:${palette[key]};`).join("");
}

/**
 * Renders the theme as CSS custom properties for the root layout's
 * `<style id="theme-tokens">`. Returns an empty string for a null theme.
 */
export function tokensToCss(theme: ThemeConfig): string {
  const { palette } = theme.tokens;
  const bodyVar = FONT_CSS_VAR[theme.tokens.fontFamily];
  const headingVar = FONT_CSS_VAR[theme.tokens.fontHeading];

  // The light palette is scoped to `:not(.dark)` so it can never leak into
  // dark mode: `html:root` (specificity 0,1,1) would otherwise beat the
  // globals.css `.dark` block (0,1,0) and leave light surfaces behind.
  return [
    "html:root{",
    `--radius:${shapeToRadius(theme.tokens.shape)};`,
    `--font-sans:${bodyVar};`,
    `--font-heading:${headingVar};`,
    "}",
    "html:root:not(.dark){",
    paletteToCss(palette.light),
    "}",
    "html:root.dark{",
    paletteToCss(palette.dark),
    "}",
  ].join("");
}

/* ==========================================================================
   theme_settings (refactorCode/theme-settings.md) → CSS variables
   --------------------------------------------------------------------------
   The DB-switchable theme layer. `theme_settings.config` carries its own
   palette / typography / component-variant payload (a different shape from
   `ThemeConfig`), so it gets a dedicated renderer that maps 1:1 onto the
   same CSS custom properties consumed by the rest of the engine.

   Tokens the spec palette does not define (--muted-foreground, --gold,
   --gold-foreground, --navy, --muted, …) keep the globals.css defaults, so
   a theme_settings theme can never blank out the brand anchors. The dark
   block is emitted only when `darkColors` is present; otherwise the
   globals.css dark palette stays in effect.
   ========================================================================== */

/** theme_settings `ColorPalette` key → CSS custom property. */
const THEME_SETTINGS_TOKEN_PROPS: ReadonlyArray<
  readonly [keyof ColorPalette, string]
> = [
  ["primary", "--primary"],
  ["primaryForeground", "--primary-foreground"],
  ["secondary", "--secondary"],
  ["secondaryForeground", "--secondary-foreground"],
  ["accent", "--accent"],
  ["accentForeground", "--accent-foreground"],
  ["background", "--background"],
  ["foreground", "--foreground"],
  ["card", "--card"],
  ["cardForeground", "--card-foreground"],
  ["border", "--border"],
  ["ring", "--ring"],
];

/** Component variant → CSS variable emitted for future component consumption. */
const COMPONENT_VARIANT_PROPS: ReadonlyArray<
  readonly [keyof ComponentThemeConfig, string]
> = [
  ["headerStyle", "--header-style"],
  ["footerStyle", "--footer-style"],
  ["buttonStyle", "--button-style"],
  ["cardVariant", "--card-variant"],
];

function themeSettingsPaletteToCss(palette: ColorPalette): string {
  return THEME_SETTINGS_TOKEN_PROPS.map(
    ([key, prop]) => `${prop}:${palette[key]};`,
  ).join("");
}

/**
 * Renders a `theme_settings` config as CSS custom properties for the root
 * layout's `<style id="theme-tokens">` (same `html:root` specificity trick
 * as `tokensToCss`, so there is no flash of the default theme). Emits the
 * palette (light + optional dark), radius, font families, base font size,
 * component-variant variables and the raw `customCss`.
 */
/* ==========================================================================
   ThemeConfig ⇄ ThemeSettingsConfig converters
   ========================================================================== */

/** CSS family stacks stored in `theme_settings.typography` per font id. */
const FONT_STACK: Record<BodyFontId | HeadingFontId, string> = {
  "noto-sans": "Noto Sans Thai, sans-serif",
  "noto-serif": "Noto Serif Thai, serif",
  sarabun: "Sarabun, sans-serif",
  kanit: "Kanit, sans-serif",
  prompt: "Prompt, sans-serif",
};

/** Reverse `FONT_STACK` — find the font id by family name in a CSS stack. */
function stackToFontId(
  stack: string,
  fallback: BodyFontId | HeadingFontId,
): BodyFontId | HeadingFontId {
  const s = stack.toLowerCase();
  if (s.includes("sarabun")) return "sarabun";
  if (s.includes("kanit")) return "kanit";
  if (s.includes("prompt")) return "prompt";
  if (s.includes("noto serif")) return "noto-serif";
  if (s.includes("noto sans")) return "noto-sans";
  return fallback;
}

/** Editor palette → `theme_settings` ColorPalette (card/border/ring derived). */
function paletteToColorPalette(p: ThemePalette): ColorPalette {
  return {
    primary: p.primary,
    primaryForeground: p.primaryForeground,
    secondary: p.secondary,
    secondaryForeground: p.secondaryForeground,
    accent: p.accent,
    accentForeground: p.accentForeground,
    background: p.background,
    foreground: p.foreground,
    card: p.background,
    cardForeground: p.foreground,
    border: p.secondary,
    ring: p.primary,
  };
}

/** `theme_settings` ColorPalette → editor palette; gold/navy keep defaults. */
function colorPaletteToPalette(
  c: ColorPalette,
  defaults: ThemePalette,
): ThemePalette {
  return {
    primary: c.primary,
    primaryForeground: c.primaryForeground,
    secondary: c.secondary,
    secondaryForeground: c.secondaryForeground,
    accent: c.accent,
    accentForeground: c.accentForeground,
    background: c.background,
    foreground: c.foreground,
    mutedForeground: defaults.mutedForeground,
    gold: defaults.gold,
    goldForeground: defaults.goldForeground,
    navy: defaults.navy,
  };
}

const DEFAULT_COMPONENTS: ComponentThemeConfig = {
  headerStyle: "sticky",
  footerStyle: "expanded",
  buttonStyle: "rounded",
  cardVariant: "bordered",
};

/**
 * Convert the editor's `ThemeConfig` (draft) into a `ThemeSettingsConfig`
 * row. Colors/typography come from the draft; the row identity, component
 * variants and custom CSS are preserved from the existing row (if any).
 * Used by `saveTheme` so the active `theme_settings` row (which the root
 * layout renders as CSS variables) follows the editor's palette.
 */
export function themeConfigToThemeSettingsConfig(
  theme: ThemeConfig,
  existing?: ThemeSettingsConfig,
): ThemeSettingsConfig {
  return {
    themeName:
      existing?.themeName ?? { th: "ธีมที่ปรับแต่ง", en: "Custom theme" },
    isDarkModeEnabled: existing?.isDarkModeEnabled ?? true,
    lightColors: paletteToColorPalette(theme.tokens.palette.light),
    darkColors: paletteToColorPalette(theme.tokens.palette.dark),
    typography: {
      fontFamily: {
        heading: FONT_STACK[theme.tokens.fontHeading],
        body: FONT_STACK[theme.tokens.fontFamily],
      },
      baseFontSize: existing?.typography.baseFontSize ?? "16px",
      borderRadius: theme.tokens.shape === "sharp" ? "0rem" : "0.5rem",
    },
    components: existing?.components ?? DEFAULT_COMPONENTS,
    customCss: existing?.customCss,
  };
}

/**
 * Convert an active `theme_settings` row back into the editor's `ThemeConfig`
 * so the editor shows the colors/typography the site actually renders.
 * `base` supplies the layout (hero/sections live in `web_config`, not
 * `theme_settings`) and the gold/navy brand defaults.
 */
export function themeSettingsToThemeConfig(
  config: ThemeSettingsConfig,
  base: ThemeConfig,
): ThemeConfig {
  return {
    ...base,
    tokens: {
      palette: {
        light: colorPaletteToPalette(config.lightColors, base.tokens.palette.light),
        dark: colorPaletteToPalette(
          config.darkColors ?? config.lightColors,
          base.tokens.palette.dark,
        ),
      },
      fontFamily: stackToFontId(
        config.typography.fontFamily.body,
        "noto-sans",
      ) as BodyFontId,
      fontHeading: stackToFontId(
        config.typography.fontFamily.heading,
        "noto-serif",
      ) as HeadingFontId,
      shape:
        config.typography.borderRadius === "0rem" ? "sharp" : "rounded",
    },
    layout: base.layout,
  };
}

export function themeSettingsToCss(config: ThemeSettingsConfig): string {
  const { typography, components } = config;
  const darkPalette = config.darkColors ? themeSettingsPaletteToCss(config.darkColors) : "";
  // Non-color tokens (radius, fonts, font-size, component variants) apply in
  // both modes on `html:root`. The light palette is scoped to `:not(.dark)`:
  // with no `darkColors` there is no `html:root.dark` block, so an unscoped
  // `html:root` light block would override the globals.css `.dark` palette
  // (higher specificity) and leave the UI half-dark (light cards/text). The
  // dark palette (when present) keeps beating globals.css via `html:root.dark`.
  return [
    "html:root{",
    `--radius:${typography.borderRadius};`,
    `--font-sans:${typography.fontFamily.body};`,
    `--font-heading:${typography.fontFamily.heading};`,
    `font-size:${typography.baseFontSize};`,
    COMPONENT_VARIANT_PROPS.map(
      ([key, prop]) => `${prop}:${components[key]};`,
    ).join(""),
    "}",
    `html:root:not(.dark){${themeSettingsPaletteToCss(config.lightColors)}}`,
    darkPalette ? `html:root.dark{${darkPalette}}` : "",
    config.customCss ?? "",
  ].join("");
}

/* ==========================================================================
   WCAG 2.1 contrast validation (used by the theme editor)
   ========================================================================== */

type RGB = { r: number; g: number; b: number };

/** Parse `#rgb` / `#rrggbb` (alpha ignored) or `oklch(l c h [/ a])`. */
export function parseColor(input: string): RGB | null {
  const value = input.trim().toLowerCase();
  if (value.startsWith("#")) return parseHex(value);
  if (value.startsWith("oklch")) return parseOklch(value);
  return null;
}

function parseHex(value: string): RGB | null {
  const hex = value.replace(/^#/, "");
  if (/^[0-9a-f]{3}$/.test(hex)) {
    return {
      r: parseInt(hex[0] + hex[0], 16) / 255,
      g: parseInt(hex[1] + hex[1], 16) / 255,
      b: parseInt(hex[2] + hex[2], 16) / 255,
    };
  }
  if (/^[0-9a-f]{6}([0-9a-f]{2})?$/.test(hex)) {
    return {
      r: parseInt(hex.slice(0, 2), 16) / 255,
      g: parseInt(hex.slice(2, 4), 16) / 255,
      b: parseInt(hex.slice(4, 6), 16) / 255,
    };
  }
  return null;
}

/**
 * OKLCH → gamma-encoded sRGB (Björn Ottosson's OKLab → linear sRGB, then the
 * sRGB transfer function). Out-of-gamut values are clamped — good enough for
 * contrast validation. Returns the same gamma-encoded space as `parseHex`,
 * which `relativeLuminance` linearizes back.
 */
function parseOklch(value: string): RGB | null {
  const match = /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*[\d.]+)?\s*\)$/.exec(
    value,
  );
  if (!match) return null;
  const L = Number(match[1]);
  const C = Number(match[2]);
  const H = Number(match[3]);

  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const toGamma = (x: number) => {
    const clamped = Math.min(1, Math.max(0, x));
    return clamped <= 0.0031308
      ? 12.92 * clamped
      : 1.055 * clamped ** (1 / 2.4) - 0.055;
  };
  return {
    r: toGamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: toGamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: toGamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  };
}

/**
 * WCAG 2.1 relative luminance. `parseColor` returns gamma-corrected (sRGB)
 * components, so linearize each channel first (WCAG luminance is computed on
 * linear sRGB).
 */
function relativeLuminance({ r, g, b }: RGB): number {
  const linearize = (c: number) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  return (
    0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b)
  );
}

/** WCAG 2.1 contrast ratio (1–21). */
export function contrastRatio(a: string | RGB, b: string | RGB): number {
  const la = typeof a === "string" ? parseColor(a) : a;
  const lb = typeof b === "string" ? parseColor(b) : b;
  if (!la || !lb) return 0;
  const l1 = relativeLuminance(la);
  const l2 = relativeLuminance(lb);
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

/** Pairs that must pass WCAG AA (4.5:1), validated per light/dark palette. */
const CONTRAST_PAIRS: ReadonlyArray<readonly [keyof ThemePalette, keyof ThemePalette]> = [
  ["primary", "primaryForeground"],
  ["background", "foreground"],
  ["accent", "accentForeground"],
  ["gold", "goldForeground"],
];

/** A single WCAG 2.1 AA failure with enough structure for UI wiring. */
export interface ContrastFailure {
  mode: "light" | "dark";
  /** Text color token key (a `ThemePalette`/`ColorPalette` key or a literal like `#ffffff`). */
  fg: string;
  /** Surface color token key. */
  bg: string;
  ratio: number;
}

const contrastFailureMessage = (f: ContrastFailure) =>
  `${f.mode}: ${f.fg} vs ${f.bg} = ${f.ratio.toFixed(2)}:1 (needs ≥ 4.5)`;

/**
 * Structured WCAG 2.1 AA failures for a Theme Engine config (empty = pass).
 * White-on-navy (hero/footer surfaces) is validated against `#ffffff`.
 */
export function validateThemePairs(theme: ThemeConfig): ContrastFailure[] {
  const failures: ContrastFailure[] = [];
  for (const mode of ["light", "dark"] as const) {
    const palette = theme.tokens.palette[mode];
    for (const [fg, bg] of CONTRAST_PAIRS) {
      const ratio = contrastRatio(palette[fg], palette[bg]);
      if (ratio < 4.5) failures.push({ mode, fg, bg, ratio });
    }
    const navyWhite = contrastRatio(palette.navy, "#ffffff");
    if (navyWhite < 4.5) {
      failures.push({ mode, fg: "navy", bg: "#ffffff", ratio: navyWhite });
    }
  }
  return failures;
}

/**
 * Returns a list of human-readable WCAG 2.1 AA failures (empty = pass).
 * White-on-navy (hero/footer surfaces) is validated against `#ffffff`.
 */
export function validateTheme(theme: ThemeConfig): string[] {
  return validateThemePairs(theme).map(contrastFailureMessage);
}

/** `theme_settings` ColorPalette key → the text/background pair it must clear. */
const THEME_SETTINGS_CONTRAST_PAIRS: ReadonlyArray<
  readonly [keyof ColorPalette, keyof ColorPalette]
> = [
  ["primary", "primaryForeground"],
  ["secondary", "secondaryForeground"],
  ["accent", "accentForeground"],
  ["background", "foreground"],
  ["card", "cardForeground"],
];

/**
 * Structured WCAG 2.1 AA failures for a `theme_settings` config (light +
 * optional dark palette) — empty when the theme passes.
 */
export function validateThemeSettingsPairs(
  config: ThemeSettingsConfig,
): ContrastFailure[] {
  const failures: ContrastFailure[] = [];
  const check = (mode: "light" | "dark", palette: ColorPalette) => {
    for (const [fg, bg] of THEME_SETTINGS_CONTRAST_PAIRS) {
      const ratio = contrastRatio(palette[fg], palette[bg]);
      if (ratio < 4.5) failures.push({ mode, fg, bg, ratio });
    }
  };
  check("light", config.lightColors);
  if (config.darkColors) check("dark", config.darkColors);
  return failures;
}

/**
 * Validates a `theme_settings` config (light + optional dark palette) against
 * WCAG 2.1 AA (4.5:1) for every text-on-surface pair the tokens drive.
 * Returns human-readable failures, empty when the theme passes.
 */
export function validateThemeSettings(config: ThemeSettingsConfig): string[] {
  return validateThemeSettingsPairs(config).map(contrastFailureMessage);
}

/* ==========================================================================
   tweakcn.com/community import / export (shadcn CSS variable format)
   --------------------------------------------------------------------------
   Community themes are shared as shadcn CSS variables in `:root` (light) and
   `.dark` blocks, values being hsl triplets (`0 0% 100%`), `hsl(...)` or
   `oklch(...)`. `parseShadcnThemeCss` turns such a paste into palette
   overrides; `themeToShadcnCss` emits the current theme back in the same
   format so it can be shared on tweakcn.
   ========================================================================== */

/** HSL triplet → #rrggbb (round-trippable through `parseColor`). */
function hslToHex(h: number, s: number, l: number): string {
  const sat = s / 100;
  const light = l / 100;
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

/** Normalize one CSS variable value into a color our palette can store. */
function normalizeShadcnColor(value: string): string | null {
  const v = value.trim().toLowerCase();
  if (/^#[0-9a-f]{3,8}$/.test(v)) return v;
  if (v.startsWith("oklch")) return v;
  if (v.startsWith("hsl")) {
    // hsl(210 40% 98%) or hsl(210, 40%, 98%)
    const inner = v.replace(/^hsl\(/, "").replace(/\)$/, "");
    const parts = inner.split(/[\s,]+/).filter(Boolean);
    if (parts.length === 3 && parts.every((p) => p.endsWith("%") || /^\d+(\.\d+)?$/.test(p))) {
      const h = parseFloat(parts[0]);
      const s = parseFloat(parts[1]);
      const l = parseFloat(parts[2]);
      if (!Number.isNaN(h) && !Number.isNaN(s) && !Number.isNaN(l)) {
        return hslToHex(h, s, l);
      }
    }
    return null;
  }
  // Bare triplet — the classic shadcn format: `0 0% 100%`
  const triplet = v.match(/^([\d.]+)\s+([\d.]+)%\s+([\d.]+)%$/);
  if (triplet) {
    return hslToHex(
      parseFloat(triplet[1]),
      parseFloat(triplet[2]),
      parseFloat(triplet[3]),
    );
  }
  return null;
}

/** shadcn CSS token → `ThemePalette` key (tokens we can store). */
const SHADCN_TO_PALETTE: Record<string, keyof ThemePalette> = {
  "--background": "background",
  "--foreground": "foreground",
  "--primary": "primary",
  "--primary-foreground": "primaryForeground",
  "--secondary": "secondary",
  "--secondary-foreground": "secondaryForeground",
  "--accent": "accent",
  "--accent-foreground": "accentForeground",
  "--muted-foreground": "mutedForeground",
  "--gold": "gold",
  "--gold-foreground": "goldForeground",
  "--navy": "navy",
};

/**
 * Parse a tweakcn/community CSS paste into light + dark palette overrides.
 * `:root` → light, `.dark` → dark; `oklch`, `hsl(...)` and bare hsl triplets
 * are accepted. Returns `null` when no recognizable token was found.
 */
export function parseShadcnThemeCss(
  css: string,
): { light: Partial<ThemePalette>; dark: Partial<ThemePalette> } | null {
  const result: { light: Partial<ThemePalette>; dark: Partial<ThemePalette> } =
    { light: {}, dark: {} };
  let anyToken = false;

  // Split into blocks: selector { ... }
  const blockRe =
    /([^{}]+)\{([^{}]*)\}/g;
  let block: RegExpExecArray | null;
  while ((block = blockRe.exec(css)) !== null) {
    const selector = block[1].toLowerCase();
    const isDark = selector.includes(".dark") || selector.includes("[data-theme=dark]") || selector.includes("[class~=\"dark\"]");
    const isRoot = selector.includes(":root") || selector.includes("html");
    const mode: "light" | "dark" | null = isDark ? "dark" : isRoot ? "light" : null;
    if (!mode) continue;

    const declRe = /--([a-z0-9-]+)\s*:\s*([^;]+);/g;
    let decl: RegExpExecArray | null;
    while ((decl = declRe.exec(block[2])) !== null) {
      const key = `--${decl[1]}`;
      const paletteKey = SHADCN_TO_PALETTE[key];
      if (!paletteKey) continue;
      const color = normalizeShadcnColor(decl[2]);
      if (!color) continue;
      result[mode][paletteKey] = color;
      anyToken = true;
    }
  }

  return anyToken ? result : null;
}

/**
 * Emit the current theme as shadcn/tweakcn CSS variables — `:root` for the
 * light palette and `.dark` for the dark one, plus the standard shadcn tokens
 * (card/popover/muted/border/ring) derived from the palette so the export is
 * a complete, shareable theme.
 */
export function themeToShadcnCss(theme: ThemeConfig): string {
  const { light, dark } = theme.tokens.palette;
  const block = (mode: ThemePalette): string =>
    [
      `--background: ${mode.background};`,
      `--foreground: ${mode.foreground};`,
      `--card: ${mode.background};`,
      `--card-foreground: ${mode.foreground};`,
      `--popover: ${mode.background};`,
      `--popover-foreground: ${mode.foreground};`,
      `--primary: ${mode.primary};`,
      `--primary-foreground: ${mode.primaryForeground};`,
      `--secondary: ${mode.secondary};`,
      `--secondary-foreground: ${mode.secondaryForeground};`,
      `--muted: ${mode.secondary};`,
      `--muted-foreground: ${mode.mutedForeground};`,
      `--accent: ${mode.accent};`,
      `--accent-foreground: ${mode.accentForeground};`,
      `--destructive: #ef4444;`,
      `--destructive-foreground: #ffffff;`,
      `--border: ${mode.secondary};`,
      `--input: ${mode.secondary};`,
      `--ring: ${mode.primary};`,
      `--gold: ${mode.gold};`,
      `--gold-foreground: ${mode.goldForeground};`,
      `--navy: ${mode.navy};`,
    ].join("\n  ");

  return `:root {\n  ${block(light)}\n}\n\n.dark {\n  ${block(dark)}\n}\n`;
}
