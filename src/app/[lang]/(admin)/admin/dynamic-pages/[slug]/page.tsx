import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { DynamicPageEditor } from "@/components/dynamic-pages/DynamicPageEditor";
import { getDictionary, getLocale } from "@/i18n/request";
import { getDynamicPageForAdmin } from "@/lib/data-service";
import { getLocalizedText } from "@/lib/i18n-utils";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: `admin/dynamic-pages/${slug}`,
    title:
      slug === "new"
        ? dict.admin.dynamicPageEditor.newPage
        : dict.admin.dynamicPageEditor.editPage,
    description: dict.admin.dynamicPageEditor.subtitle,
  });
}

/**
 * Admin editor for one Craft.js dynamic page. `slug = "new"` opens the
 * editor in create mode; any other slug loads the matching `dynamic_pages`
 * row. Saving goes through `saveDynamicPage` (admin-guarded server action,
 * audit-logged) which rejects slugs colliding with `pages` (Tiptap) or
 * `dynamic_pages`. Guarded by the admin layout
 * (src/app/[lang]/(admin)/admin/layout.tsx).
 */
export default async function DynamicPageEditorAdminPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const isNew = slug === "new";
  const [dict, lang, page] = await Promise.all([
    getDictionary(),
    getLocale(),
    isNew ? Promise.resolve(undefined) : getDynamicPageForAdmin(slug),
  ]);
  if (!isNew && !page) notFound();
  const pageTitle = isNew
    ? dict.admin.dynamicPageEditor.newPage
    : getLocalizedText(page!.title, lang);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {isNew
          ? dict.admin.dynamicPageEditor.newPage
          : dict.admin.dynamicPageEditor.editPage}
      </p>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {pageTitle}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {dict.admin.dynamicPageEditor.subtitle}
      </p>

      <Link
        href={`/${lang}/admin/dynamic-pages`}
        className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {dict.admin.dynamicPageEditor.back}
      </Link>

      <DynamicPageEditor
        dict={dict}
        lang={lang}
        initialPage={page ?? null}
        initialSlug={isNew ? "" : slug}
      />
    </div>
  );
}
