import Link from "next/link";
import { ArrowRight, Clock, Wallet } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { getLocalizedText } from "@/lib/i18n-utils";
import { eserviceUrl } from "@/lib/nav-url";
import { cn } from "@/lib/utils";
import type { EService, EServiceStatus } from "@/types/open-ita";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

const STATUS_STYLES: Record<EServiceStatus, string> = {
  online:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300",
  inperson:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",
  hybrid:
    "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300",
};

export function EServiceCard({
  service,
  dict,
  lang,
}: {
  service: EService;
  dict: Dictionary;
  lang: Locale;
}) {
  return (
    <Link
      href={eserviceUrl(lang, service.slug)}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10"
    >
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-gold to-primary transition-transform duration-300 group-hover:scale-x-100"
      />
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-heading text-lg font-semibold text-foreground">
          {getLocalizedText(service.title, lang)}
        </h3>
        <Badge
          variant="outline"
          className={cn("shrink-0 rounded-full font-medium", STATUS_STYLES[service.status])}
        >
          {dict.eservices.status[service.status]}
        </Badge>
      </div>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
        {getLocalizedText(service.shortDesc, lang)}
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border/70 pt-4 text-xs text-muted-foreground">
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <Wallet className="size-3.5 shrink-0 text-gold" aria-hidden />
          <span className="truncate">{getLocalizedText(service.fees, lang)}</span>
        </span>
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <Clock className="size-3.5 shrink-0 text-gold" aria-hidden />
          <span className="truncate">{getLocalizedText(service.processingTime, lang)}</span>
        </span>
      </div>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary transition-transform duration-300 group-hover:translate-x-1">
        {dict.eservices.details}
        <ArrowRight className="size-4" aria-hidden />
      </span>
    </Link>
  );
}
