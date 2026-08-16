"use client";

import { useNode } from "@craftjs/core";

interface TableNodeProps {
  rows?: string[][];
  caption?: string;
  className?: string;
}

/**
 * Craft.js table node — a data table (2D string grid) with an optional
 * caption. The first row is treated as the header row. Leaf node.
 */
export function TableNode({
  rows = [
    ["Column 1", "Column 2"],
    ["—", "—"],
  ],
  caption = "",
  className = "",
}: TableNodeProps) {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <div
      ref={(ref) => {
        if (ref) connect(drag(ref));
      }}
      className={`my-4 overflow-x-auto ${className}`}
    >
      <table className="w-full border-collapse text-sm">
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className={r === 0 ? "bg-muted/50" : undefined}>
              {row.map((cell, c) => (
                <td
                  key={c}
                  className={
                    r === 0
                      ? "border border-border px-3 py-2 font-semibold"
                      : "border border-border px-3 py-2"
                  }
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {caption && (
        <p className="mt-1.5 text-center text-xs text-muted-foreground">
          {caption}
        </p>
      )}
    </div>
  );
}

TableNode.craft = {
  displayName: "Table",
  props: {
    rows: [
      ["Column 1", "Column 2"],
      ["—", "—"],
    ],
    caption: "",
    className: "",
  },
  rules: {
    canDrag: () => true,
    canDrop: () => false,
  },
};
