"use client";

import { useNode } from "@craftjs/core";
import Image from "next/image";

interface ImageNodeProps {
  src?: string;
  alt?: string;
  caption?: string;
  className?: string;
}

/**
 * Craft.js image node — a banner/photo block with an optional caption.
 * Leaf node (no children); configure `src`/`alt`/`caption` via props.
 */
export function ImageNode({
  src = "",
  alt = "",
  caption = "",
  className = "",
}: ImageNodeProps) {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <figure
      ref={(ref) => {
        if (ref) connect(drag(ref));
      }}
      className={`my-4 ${className}`}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <Image
          src={src}
          alt={alt}
          width={120}
          height={60}
          className="mx-auto max-h-96 rounded-xl object-cover"
        />
      ) : (
        <div className="flex min-h-[90px] items-center justify-center rounded-xl border border-dashed border-muted-foreground/30 text-sm text-muted-foreground">
          Image
        </div>
      )}
      {caption && (
        <figcaption className="mt-2 text-center text-sm text-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

ImageNode.craft = {
  displayName: "Image",
  props: {
    src: "",
    alt: "",
    caption: "",
    className: "",
  },
  rules: {
    canDrag: () => true,
    canDrop: () => false,
  },
};
