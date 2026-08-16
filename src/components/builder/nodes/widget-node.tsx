"use client";

import { useNode } from "@craftjs/core";

type WidgetVariant = "info" | "notice" | "banner";

interface WidgetNodeProps {
  variant?: WidgetVariant;
  title?: string;
  text?: string;
  url?: string;
  className?: string;
}

const VARIANT_STYLES: Record<
  WidgetVariant,
  { box: string; badge: string }
> = {
  info: { box: "border-primary/30 bg-primary/5", badge: "Info" },
  notice: { box: "border-amber-500/40 bg-amber-500/5", badge: "Notice" },
  banner: { box: "border-gold/40 bg-gradient-to-br from-gold/10 to-transparent", badge: "Banner" },
};

/**
 * Craft.js widget node — a highlighted info/notice/banner box (title + text
 * + optional link). Leaf node; switch the look via the `variant` prop.
 */
export function WidgetNode({
  variant = "info",
  title = "Widget title",
  text = "Widget body text…",
  url = "",
  className = "",
}: WidgetNodeProps) {
  const {
    connectors: { connect, drag },
  } = useNode();
  const style = VARIANT_STYLES[variant] ?? VARIANT_STYLES.info;

  return (
    <div
      ref={(ref) => {
        if (ref) connect(drag(ref));
      }}
      className={`my-4 rounded-xl border p-5 ${style.box} ${className}`}
    >
      <span className="inline-block rounded-full bg-foreground/10 px-2.5 py-0.5 text-xs font-bold tracking-wider uppercase">
        {style.badge}
      </span>
      {title && (
        <h3 className="mt-2 font-heading text-lg font-bold text-foreground">
          {title}
        </h3>
      )}
      {text && (
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {text}
        </p>
      )}
      {url && (
        <a
          href={url}
          className="mt-3 inline-block text-sm font-semibold text-primary hover:underline"
        >
          Read more →
        </a>
      )}
    </div>
  );
}

WidgetNode.craft = {
  displayName: "Widget",
  props: {
    variant: "info",
    title: "Widget title",
    text: "Widget body text…",
    url: "",
    className: "",
  },
  rules: {
    canDrag: () => true,
    canDrop: () => false,
  },
};
