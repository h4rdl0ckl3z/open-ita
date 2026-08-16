"use client";

import { useNode } from "@craftjs/core";
import { ReactNode } from "react";

interface ContainerNodeProps {
  children?: ReactNode;
  className?: string;
  padding?: string;
}

/**
 * Craft.js container node (`refactorCode/example_code.md` §4) — a draggable,
 * droppable layout block for the dynamic page builder. Rendered read-only
 * (non-editable) on public pages via the `PageRenderer` engine.
 */
export function ContainerNode({
  children,
  className = "",
  padding = "p-4",
}: ContainerNodeProps) {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <div
      ref={(ref) => {
        if (ref) connect(drag(ref));
      }}
      className={`min-h-[50px] border border-dashed border-muted-foreground/30 ${padding} ${className}`}
    >
      {children}
    </div>
  );
}

ContainerNode.craft = {
  displayName: "Container",
  props: {
    padding: "p-4",
    className: "",
  },
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
};
