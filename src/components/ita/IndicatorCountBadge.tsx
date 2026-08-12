import { cn } from "@/lib/utils";

/**
 * Tiny gold count pill shown next to the ITA nav item (desktop dropdown
 * trigger, mobile sheet disclosure and the bottom nav) — displays the total
 * ITA indicator count (O1–O41). `aria-hidden`: the nav item's own label
 * carries the accessible name; the number is decorative context.
 */
export function IndicatorCountBadge({
  count,
  className,
}: {
  count: number;
  className?: string;
}) {
  if (count <= 0) return null;
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gold/15 px-1.5 text-[10px] font-bold tabular-nums text-gold-foreground ring-1 ring-gold/30 dark:text-gold",
        className,
      )}
    >
      {count}
    </span>
  );
}
