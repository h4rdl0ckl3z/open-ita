import Link from "next/link";
import { ArrowRight, FileText, Scale, Users, Wallet, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { navUrl } from "@/lib/nav-url";
import type { ItaCategory } from "@/types/open-ita";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

const CATEGORY_ICONS: Record<ItaCategory, LucideIcon> = {
  policy: FileText,
  procurement: Scale,
  hr: Users,
  budget: Wallet,
};

export function ItaQuickAccess({
  dict,
  lang,
  counts,
}: {
  dict: Dictionary;
  lang: Locale;
  counts: Record<ItaCategory, number>;
}) {
  const categories: { key: ItaCategory; title: string; desc: string }[] = [
    { key: "policy", title: dict.quick.policy.title, desc: dict.quick.policy.desc },
    { key: "procurement", title: dict.quick.procurement.title, desc: dict.quick.procurement.desc },
    { key: "hr", title: dict.quick.hr.title, desc: dict.quick.hr.desc },
    { key: "budget", title: dict.quick.budget.title, desc: dict.quick.budget.desc },
  ];

  return (
    <section id="quick" className="scroll-mt-28 bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground dark:text-gold uppercase">
            {dict.quick.eyebrow}
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {dict.quick.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            {dict.quick.subtitle}
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = CATEGORY_ICONS[category.key];
            return (
              <Link
                key={category.key}
                href={`${navUrl("ita", lang)}?category=${category.key}`}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10"
              >
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-gold to-primary transition-transform duration-300 group-hover:scale-x-100"
                />
                <span className="mb-5 inline-flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="font-heading text-lg font-semibold">
                  {category.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {category.desc}
                </p>
                <span className="mt-5 flex items-center justify-between border-t border-border/70 pt-4">
                  <span className="text-xs font-medium text-muted-foreground">
                    {counts[category.key]} {dict.quick.docs}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 text-sm font-medium text-primary",
                      "transition-transform duration-300 group-hover:translate-x-1",
                    )}
                  >
                    <ArrowRight className="size-4" aria-hidden />
                    <span className="sr-only">{category.title}</span>
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
