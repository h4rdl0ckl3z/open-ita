import { Info } from "lucide-react";

import { SITE_CONFIG } from "@/lib/config";
import type { Dictionary } from "@/i18n/request";

export function DemoBanner({ dict }: { dict: Dictionary }) {
  if (!SITE_CONFIG.isDemoMode) return null;

  return (
    <div className="flex items-center justify-center gap-2 border-b border-gold/40 bg-gold/15 px-4 py-1.5 text-center text-xs font-medium text-gold-foreground">
      <Info className="size-3.5 shrink-0" aria-hidden />
      <span className="dark:text-yellow-200 text-gold-foreground">{dict.demo.banner}</span>
    </div>
  );
}
