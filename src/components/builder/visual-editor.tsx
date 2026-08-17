"use client";

import { Editor, useEditor } from "@craftjs/core";
import type { ReactElement } from "react";

import { HydratedFrame } from "./hydrated-frame";
import { builderResolver } from "./resolver";

/** One draggable entry in the component palette. */
export interface BuilderItem {
  key: string;
  label: string;
  node: ReactElement;
}

/**
 * Palette of draggable components. Each row is wired through Craft.js
 * `connectors.create`, so dragging it onto the canvas inserts a new node.
 */
export function BuilderPalette({ items }: { items: BuilderItem[] }) {
  const { connectors } = useEditor();
  return (
    <div className="space-y-1.5">
      {items.map((item) => (
        <div
          key={item.key}
          ref={(ref) => {
            if (ref) connectors.create(ref, item.node);
          }}
          className="cursor-grab rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium transition-colors hover:border-primary/50 hover:bg-accent"
        >
          {item.label}
        </div>
      ))}
    </div>
  );
}

/**
 * Full Craft.js editor (drag & drop) bound to a serialized JSON string.
 * The canvas hydrates from `serializedState` on mount; every node change is
 * serialized back through `onChange`, keeping the editor's `layout_nodes`
 * JSON in sync for saving.
 */
export function VisualBuilder({
  serializedState,
  onChange,
  palette,
}: {
  serializedState: string;
  onChange: (json: string) => void;
  palette: BuilderItem[];
}) {
  return (
    <Editor
      resolver={builderResolver}
      onNodesChange={(query) => {
        try {
          onChange(query.serialize());
        } catch {
          // Keep the last valid JSON if a mid-edit serialization fails.
        }
      }}
    >
      <div className="flex gap-4">
        <div className="w-44 shrink-0">
          <BuilderPalette items={palette} />
        </div>
        <div className="min-h-[320px] flex-1 rounded-xl border border-border bg-background p-4">
          {/* Rehydrates in an effect (not during render) and keeps the canvas
              in sync when `serializedState` changes — see hydrated-frame.tsx. */}
          <HydratedFrame serializedState={serializedState} />
        </div>
      </div>
    </Editor>
  );
}
