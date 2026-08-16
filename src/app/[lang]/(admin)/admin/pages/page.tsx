import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileText, Plus } from "lucide-react";

import { DeletePageButton } from "@/components/pages/DeletePageButton";
import { Button } from "@/components/ui/button";
import { getDictionary, getLocale } from "@/i18n/request";
import { getPages } from "@/lib/data-service";
import { formatDate } from "@/lib/format";
import { getLocalizedText } from "@/lib/i18n-utils";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin/pages",
    title: dict.admin.pageEditor.title,
    description: dict.admin.pageEditor.subtitle,
  });
}

/**
 * Admin listing for Tiptap pages (`refactorCode/tiptap.md`). Lists every
 * `pages` row and links to the per-slug editor; a "new page" entry opens the
 * editor in create mode (`/admin/pages/new`). Guarded by the admin layout
 * (src/app/[lang]/(admin)/admin/layout.tsx) — admin session required.
 */
export default async function PagesAdminPage() {
  const [dict, lang, pages] = await Promise.all([
    getDictionary(),
    getLocale(),
    getPages(),
  ]);
  const t = dict.admin.pageEditor;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {t.title}
      </p>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {t.title}
        </h1>
        <Button asChild className="w-fit shrink-0">
          <Link href={`/${lang}/admin/pages/new`}>
            <Plus data-icon="inline-start" aria-hidden />
            {t.newPage}
          </Link>
        </Button>
      </div>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {t.subtitle}
      </p>

      <h2 className="mt-10 font-heading text-xl font-bold text-foreground">
        {t.listTitle}
      </h2>
      {pages.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <p className="text-sm text-muted-foreground">{t.listEmpty}</p>
        </div>
      ) : (
        <div className="mt-4 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          {pages.map((page) => (
            <Link
              key={page.slug}
              href={`/${lang}/admin/pages/${page.slug}`}
              className="group flex items-center gap-4 p-5 transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <FileText className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-foreground transition-colors group-hover:text-primary">
                  {getLocalizedText(page.title, lang)}
                </span>
                <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                  /{page.slug}
                </span>
              </span>
              <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">
                {t.updatedAt}:{" "}
                {formatDate(page.updatedAt.toISOString().slice(0, 10), lang)}
              </span>
              <DeletePageButton dict={dict} slug={page.slug} />
              <ArrowRight
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:text-primary"
                aria-hidden
              />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
