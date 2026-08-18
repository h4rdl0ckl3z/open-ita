/**
 * OpenITA — e-Services lib helpers (grouped).
 *
 * Single import surface for the e-service domain helpers:
 *
 * - `./categories` — the three e-Service groups (display order, guard,
 *   localized label) + the homepage "Popular services" selection;
 * - `./icons` — lucide icon resolution + `EServiceIcon` renderer;
 * - `./manual` — the structured 6-element citizen manual (ITA O28):
 *   derivation from flat fields, no-blank normalization and defaults.
 *
 * Use `import { … } from "@/lib/eservices"` everywhere.
 */
export * from "./categories";
export * from "./icons";
export * from "./manual";
