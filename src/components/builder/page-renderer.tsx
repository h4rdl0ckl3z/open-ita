"use client";

import { Editor, Frame } from "@craftjs/core";
import { ContainerNode } from "./nodes/container-node";

/** Resolver map — every custom node that can appear in a serialized layout. */
const resolver = {
  ContainerNode,
};

interface PageRendererProps {
  serializedState: string;
}

/**
 * Read-only Craft.js renderer (`refactorCode/example_code.md` §4) — the
 * public engine that hydrates a serialized layout (`dynamic_pages.layout_nodes`)
 * into static markup. `enabled={false}` disables editing, so the output is
 * identical to the builder's preview but inert for visitors.
 */
export function PageRenderer({ serializedState }: PageRendererProps) {
  return (
    <Editor resolver={resolver} enabled={false}>
      <Frame data={serializedState} />
    </Editor>
  );
}
