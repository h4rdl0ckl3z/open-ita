"use client";

import { Editor, Frame } from "@craftjs/core";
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
 */
export function PageRenderer({ serializedState }: PageRendererProps) {
  return (
    <Editor resolver={builderResolver} enabled={false}>
      {/* `key` by value: Craft.js hydrates a Frame only on mount, so when the
          serialized layout changes (e.g. the admin editor's live preview) we
          remount it to reflect the new state. Identical strings keep the
          same key, so the public renderer stays stable. */}
      <Frame key={serializedState} data={serializedState} />
    </Editor>
  );
}
