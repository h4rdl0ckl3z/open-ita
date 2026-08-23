import type { Metadata } from "next";
import { Wrench } from "lucide-react";

import { getDictionary, getLocale } from "@/i18n/request";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "maintenance",
    title: dict.maintenance.title,
    description: dict.maintenance.subtitle,
  });
}

export default async function MaintenancePage() {
  const dict = await getDictionary();
  const t = dict.maintenance;

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-background px-4">
      <div className="mx-auto max-w-md text-center">
        <span className="inline-flex size-20 items-center justify-center rounded-full bg-primary/10">
          <Wrench className="size-10 text-primary" aria-hidden />
        </span>
        <h1 className="mt-6 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {t.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          {t.subtitle}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {t.contactHint}
        </p>
      </div>
    </div>
  );
}
