import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { PageRenderer } from "@/components/builder/page-renderer";
import { ItaContentEditor } from "@/components/ita/ItaContentEditor";
import { PageHeader } from "@/components/PageHeader";
import { getDictionary, getLocale } from "@/i18n/request";
import { getAdminSession } from "@/lib/auth-guard";
import { itaCodeSlug } from "@/lib/categories";
import {
  getDocumentByCode,
  getDynamicPageBySlug,
  getPageBySlug,
  getPostByItaId,
  getSiteNavBreadcrumb,
} from "@/lib/data-service";
import { getLocalizedText } from "@/lib/i18n-utils";
import { renderTiptap } from "@/lib/tiptap-render";
import { navUrl, siteUrl } from "@/lib/nav-url";
import { buildMetadata } from "@/lib/seo";

/**
 * Top-level content catch-all (`refactorCode/readme.md` — the `[slug]`
 * Dynamic Craft.js Page Renderer). Dispatches by slug:
 *
 * 1. A **published dynamic page** (`dynamic_pages`, e.g. `/th/about`) renders
 *    publicly via `PageRenderer` — no auth required.
 * 2. A **Tiptap rich-text page** (`pages`, refactorCode/tiptap.md — e.g.
 *    `/th/about-org`) renders publicly through `renderTiptap` (the same
 *    renderer the admin editor previews).
 * 3. Anything else falls through to the **ITA content-entry flow** (คู่มือ
 *    การประเมิน 2569): for an indicator code (slug = `itaCode`) an admin
 *    composes the topic's data components (องค์ประกอบด้านข้อมูล) in a
 *    bilingual Tiptap editor; visitors are sent to sign-in, unknown codes
 *    render 404.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);

  const page = await getDynamicPageBySlug(slug);
  if (page) {
    return buildMetadata({
      lang,
      path: `/${slug}`,
      title: getLocalizedText(page.title, lang),
      description: getLocalizedText(page.metaDescription, lang),
    });
  }

  const tiptapPage = await getPageBySlug(slug);
  if (tiptapPage) {
    return buildMetadata({
      lang,
      path: `/${slug}`,
      title: getLocalizedText(tiptapPage.title, lang),
      description: getLocalizedText(tiptapPage.title, lang),
    });
  }

  const doc = await getDocumentByCode(slug);
  if (!doc) {
    return { title: dict.common.notFoundTitle };
  }
  return buildMetadata({
    lang,
    path: `/${itaCodeSlug(doc.itaCode)}`,
    title: `${dict.admin.itaContent.title} — ITA ${doc.itaCode}`,
    description: dict.admin.itaContent.subtitle,
  });
}

export default async function SlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);

  // Public dynamic page (Craft.js renderer) — no auth.
  const page = await getDynamicPageBySlug(slug);
  if (page) {
    // Menu-hierarchy breadcrumb from sys_navigation, page title appended.
    const navCrumbs = await getSiteNavBreadcrumb(
      `/${lang}/${slug}`,
      lang,
      dict,
    );
    return (
      <>
        <PageHeader
          crumbs={[
            ...navCrumbs,
            { label: getLocalizedText(page.title, lang) },
          ]}
          title={getLocalizedText(page.title, lang)}
          subtitle={getLocalizedText(page.metaDescription, lang)}
        />
        <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
          <PageRenderer serializedState={JSON.stringify(page.layoutNodes)} />
        </main>
      </>
    );
  }

  // Public Tiptap page (`pages` table) — rendered through the same
  // `renderTiptap` the admin editor previews, no auth required.
  const tiptapPage = await getPageBySlug(slug);
  if (tiptapPage) {
    const html = renderTiptap(tiptapPage.content[lang as "th" | "en"]);
    const navCrumbs = await getSiteNavBreadcrumb(
      `/${lang}/${slug}`,
      lang,
      dict,
    );
    return (
      <>
        <PageHeader
          crumbs={[
            ...navCrumbs,
            { label: getLocalizedText(tiptapPage.title, lang) },
          ]}
          title={getLocalizedText(tiptapPage.title, lang)}
          subtitle=""
        />
        <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
          <article className="prose-ita">
            {html ? (
              <div dangerouslySetInnerHTML={{ __html: html }} />
            ) : (
              <p className="text-sm text-muted-foreground">
                {dict.admin.pageEditor.previewEmpty}
              </p>
            )}
          </article>
        </main>
      </>
    );
  }

  // ITA content-entry flow (admin-only, indicator codes like /th/o1).
  const [session, doc, post] = await Promise.all([
    getAdminSession(),
    getDocumentByCode(slug),
    getPostByItaId(slug),
  ]);

  if (!session) {
    // Send the visitor back to the editor they were trying to open.
    redirect(
      `${siteUrl("/auth/sign-in", lang)}?redirectTo=${encodeURIComponent(
        siteUrl(`/${slug}`, lang),
      )}`,
    );
  }
  if (!doc) notFound();

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        ITA {doc.itaCode}
      </p>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {dict.admin.itaContent.title}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {dict.admin.itaContent.subtitle}
      </p>

      <ItaContentEditor
        dict={dict}
        itaId={doc.itaCode}
        document={doc}
        initialContent={post?.content}
      />
    </div>
  );
}
