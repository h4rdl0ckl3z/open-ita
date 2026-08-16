import Link from "next/link";
import { ArrowRight, BookOpen, Clock, ExternalLink, Wallet } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EServiceAccessLink } from "@/components/eservices/EServiceAccessLink";
import { EServiceIcon } from "@/lib/eservices";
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

/** True when the service code is an ITA indicator code (e.g. "O28"). */
function isItaCode(code: string | undefined): boolean {
  return /^O\d+$/i.test(code ?? "");
}

export function EServiceCard({
  service,
  dict,
  lang,
}: {
  service: EService;
  dict: Dictionary;
  lang: Locale;
}) {
  const itaCode = isItaCode(service.code);

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 focus-within:border-primary/30 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10">
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-gold to-primary transition-transform duration-300 group-hover:scale-x-100"
      />

      {/* Icon tile + status / ITA code badges */}
      <div className="flex items-start justify-between gap-3">
        <span
          aria-hidden
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground"
        >
          <EServiceIcon icon={service.icon} slug={service.slug} className="size-6" />
        </span>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          {service.code && (
            <Badge
              variant="outline"
              className={cn(
                "rounded-md font-mono text-[10px]",
                itaCode && "border-gold/50 bg-gold/10 text-gold-foreground dark:text-gold",
              )}
            >
              {itaCode ? `ITA ${service.code}` : service.code}
            </Badge>
          )}
          <Badge
            variant="outline"
            className={cn(
              "rounded-full font-medium",
              STATUS_STYLES[service.status],
            )}
          >
            {dict.eservices.status[service.status]}
          </Badge>
        </div>
      </div>

      <Link
        href={eserviceUrl(lang, service.slug)}
        className="mt-4 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <h3 className="font-heading text-lg leading-snug font-semibold text-foreground transition-colors group-hover:text-primary">
          {getLocalizedText(service.title, lang)}
        </h3>
      </Link>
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

      {/* Direct access to the real e-service + the usage manual (ITA O28) */}
      {/* Direct access to the real e-service + the usage manual (ITA O28).
          The EServiceAccessLink pings the usage counter (ITA §3.4 — e-service
          stats kept separate from website visit stats). */}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Button asChild size="sm" className="flex-1">
          <EServiceAccessLink
            slug={service.slug}
            kind="service"
            href={service.serviceUrl}
          >
            <ExternalLink data-icon="inline-start" aria-hidden />
            {dict.eservices.access}
          </EServiceAccessLink>
        </Button>
        {service.manualUrl && (
          <Button asChild size="sm" variant="outline" className="flex-1">
            <EServiceAccessLink
              slug={service.slug}
              kind="manual"
              href={service.manualUrl}
            >
              <BookOpen data-icon="inline-start" aria-hidden />
              {dict.eservices.manual}
            </EServiceAccessLink>
          </Button>
        )}
      </div>

      <Link
        href={eserviceUrl(lang, service.slug)}
        className="mt-3 inline-flex items-center gap-1 rounded-md text-sm font-medium text-primary transition-transform duration-300 group-hover:translate-x-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {dict.eservices.details}
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </div>
  );
}
