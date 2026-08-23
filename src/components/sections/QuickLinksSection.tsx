import Link from "next/link";
import {
  BarChart3,
  FileSearch,
  FileText,
  GalleryHorizontalEnd,
  Headphones,
  MessageSquareWarning,
  Scale,
  ShoppingCart,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { navUrl } from "@/lib/nav-url";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/**
 * A single quick-link entry with an icon, label and destination.
 */
interface QuickLink {
  id: string;
  icon: LucideIcon;
  href: string;
  labelKey: string;
}

/**
 * Builds the quick-link entries from the dictionary and locale. The links
 * target the main site sections — consistent with the navigation routes
 * defined in `src/lib/nav-url.ts`.
 */
function getQuickLinks(dict: Dictionary, lang: Locale): QuickLink[] {
  return [
    {
      id: "eservices",
      icon: ShoppingCart,
      href: navUrl("eservices", lang),
      labelKey: dict.quickLinks.eservices,
    },
    {
      id: "ita",
      icon: BarChart3,
      href: navUrl("itaPortal", lang),
      labelKey: dict.quickLinks.ita,
    },
    {
      id: "documents",
      icon: FileText,
      href: navUrl("ita", lang),
      labelKey: dict.quickLinks.documents,
    },
    {
      id: "egp",
      icon: Scale,
      href: navUrl("egp", lang),
      labelKey: dict.quickLinks.egp,
    },
    {
      id: "news",
      icon: FileSearch,
      href: navUrl("news", lang),
      labelKey: dict.quickLinks.news,
    },
    {
      id: "gallery",
      icon: GalleryHorizontalEnd,
      href: navUrl("gallery", lang),
      labelKey: dict.quickLinks.gallery,
    },
    {
      id: "complaint",
      icon: MessageSquareWarning,
      href: navUrl("contact", lang),
      labelKey: dict.quickLinks.complaint,
    },
    {
      id: "contact",
      icon: Headphones,
      href: navUrl("contact", lang),
      labelKey: dict.quickLinks.contact,
    },
  ];
}

/**
 * Homepage section — Quick Links (Theme Engine).
 * Displays a responsive grid of icon cards linking to the most important
 * site sections: e-Services, ITA portal, documents, e-GP, news, gallery,
 * complaint and contact. Always renders (no data dependency).
 */
export function QuickLinksSection({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const links = getQuickLinks(dict, lang);

  return (
    <section id="quick-links" className="scroll-mt-28 bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
            {dict.quickLinks.eyebrow}
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {dict.quickLinks.title}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {dict.quickLinks.subtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:gap-5">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.id}
                href={link.href}
                className={cn(
                  "group flex flex-col items-center rounded-2xl border border-border bg-card p-5 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:p-6",
                )}
              >
                <span className="inline-flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground sm:size-14">
                  <Icon className="size-6 sm:size-7" aria-hidden />
                </span>
                <span className="mt-3 text-sm font-semibold text-foreground transition-colors group-hover:text-primary sm:text-base">
                  {link.labelKey}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
