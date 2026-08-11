"use client";

/**
 * InlineScript — pre-paint inline script without React's dev warning.
 *
 * React warns when a component renders an executable `<script>` (scripts are
 * never executed when rendered on the client). Per the Next.js 16
 * "preventing flash before hydration" guide, the script is rendered with
 * `type="text/javascript"` on the server — so the browser executes it while
 * parsing the HTML, before first paint — and `type="text/plain"` on the
 * client, which makes the hydrated element inert and silences the warning.
 * `suppressHydrationWarning` accepts the server/client `type` difference.
 */
export function InlineScript({ id, html }: { id?: string; html: string }) {
  return (
    <script
      id={id}
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
