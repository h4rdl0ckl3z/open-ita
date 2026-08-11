import { cn } from "@/lib/utils";

/**
 * Organisation mark — a stylised gold Thai pavilion (tiered roof) on a
 * royal-blue gradient tile.
 */
export function OrgLogo({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-navy to-primary text-gold shadow-md shadow-primary/20 ring-1 ring-white/10",
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-6"
      >
        {/* spire */}
        <path d="M12 2.5v2.2" />
        <path d="M10.6 4.6h2.8l-1.4 2z" fill="currentColor" stroke="none" />
        {/* tiered roof */}
        <path d="M3.5 8.2 12 4.6l8.5 3.6" />
        <path d="M5.6 12.6 12 9.6l6.4 3" />
        <path d="M7.8 17 12 14.4l4.2 2.6" />
        {/* base */}
        <path d="M9.2 21h5.6" />
      </svg>
    </span>
  );
}
