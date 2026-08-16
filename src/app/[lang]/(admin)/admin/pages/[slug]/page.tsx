import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { PageEditor } from "@/components/pages/PageEditor";
import { getDictionary, getLocale } from "@/i18n/request";
import { getPageBySlug } from "@/lib/data-service";
import { getLocalizedText } from "@/lib/i18n-utils";
import { renderTiptap } from "@/lib/tiptap-render";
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
    path: `admin/pages/${slug}`,
    title:
      slug === "new"
        ? dict.admin.pageEditor.newPage
        : dict.admin.pageEditor.editPage,
    description: dict.admin.pageEditor.subtitle,
  });
}

/**
 * Admin editor for one Tiptap page. `slug = "new"` opens the editor in create
 * mode; any other slug loads the matching `pages` row. Saving goes through
 * `savePageContent` (admin-guarded server action, audit-logged), and the
 * editor shows a live preview rendered by `renderTiptap`. Guarded by the
 * admin layout (src/app/[lang]/(admin)/admin/layout.tsx).
 */
export default async function PageEditorAdminPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const isNew = slug === "new";
  const [dict, lang, page] = await Promise.all([
    getDictionary(),
    getLocale(),
    isNew ? Promise.resolve(undefined) : getPageBySlug(slug),
  ]);
  if (!isNew && !page) notFound();
  // After the guard above, `page` is defined whenever `isNew` is false.
  const pageTitle = isNew
    ? dict.admin.pageEditor.newPage
    : getLocalizedText(page!.title, lang);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {isNew ? dict.admin.pageEditor.newPage : dict.admin.pageEditor.editPage}
      </p>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {pageTitle}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {dict.admin.pageEditor.subtitle}
      </p>

      <Link
        href={`/${lang}/admin/pages`}
        className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {dict.admin.pageEditor.back}
      </Link>

      <PageEditor
        dict={dict}
        lang={lang}
        initialPage={page ?? null}
        initialSlug={isNew ? "" : slug}
        initialPreviewHtml={
          isNew
            ? undefined
            : {
                th: renderTiptap(page!.content.th),
                en: renderTiptap(page!.content.en),
              }
        }
      />
    </div>
  );
}
