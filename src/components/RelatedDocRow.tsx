import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { itaCodeSlug } from "@/lib/categories";
import { getLocalizedText } from "@/lib/i18n-utils";
import { itaDocUrl } from "@/lib/nav-url";
import type { Locale } from "@/i18n/config";
import type { ItaDocument } from "@/types/open-ita";

export function RelatedDocRow({ doc, lang }: { doc: ItaDocument; lang: Locale }) {
  return (
    <Link
      href={itaDocUrl(lang, itaCodeSlug(doc.itaCode))}
      className="group flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary hover:border-primary/30 hover:shadow-sm"
    >
      <Badge
        variant="outline"
        className="shrink-0 rounded-md font-mono text-[11px]"
      >
        ITA {doc.itaCode}
      </Badge>
      <p className="min-w-0 flex-1 truncate text-sm font-medium text-foreground transition-colors group-hover:text-primary">
        {getLocalizedText(doc.title, lang)}
      </p>
      <ChevronRight
        className="size-4 shrink-0 text-muted-foreground transition-all duration-300 group-hover:translate-x-1 group-hover:text-primary"
        aria-hidden
      />
    </Link>
  );
}
