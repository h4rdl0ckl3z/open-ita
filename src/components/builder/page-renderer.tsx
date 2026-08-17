"use client";

import { Editor } from "@craftjs/core";
import { HydratedFrame } from "./hydrated-frame";
import { builderResolver } from "./resolver";

interface PageRendererProps {
  serializedState: string;
}

/**
 * Read-only Craft.js renderer (`refactorCode/example_code.md` §4) — the
 * public engine that hydrates a serialized layout (`dynamic_pages.layout_nodes`)
 * into static markup. `enabled={false}` disables editing, so the output is
 * identical to the builder's preview but inert for visitors. Supports every
 * node in `builderResolver` (Container / Image / Table / Widget).
 *
 * `HydratedFrame` rehydrates from the serialized state inside an effect, so
 * the live preview in the admin editor updates on every edit WITHOUT the
 * `key`-remount trick — Craft.js's `Frame data={...}` deserializes during
 * render, which triggers React's "Cannot update a component while rendering
 * a different component" warning on each remount.
 */
export function PageRenderer({ serializedState }: PageRendererProps) {
  return (
    <Editor resolver={builderResolver} enabled={false}>
      <HydratedFrame serializedState={serializedState} />
    </Editor>
  );
}
