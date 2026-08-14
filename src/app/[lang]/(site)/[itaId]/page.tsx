import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { ItaContentEditor } from "@/components/ita/ItaContentEditor";
import { getDictionary, getLocale } from "@/i18n/request";
import { getAdminSession } from "@/lib/auth-guard";
import { itaCodeSlug } from "@/lib/categories";
import {
  getDocumentByCode,
  getPostByItaId,
} from "@/lib/data-service";
import { siteUrl } from "@/lib/nav-url";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ itaId: string }>;
}): Promise<Metadata> {
  const { itaId } = await params;
  const [dict, lang, doc] = await Promise.all([
    getDictionary(),
    getLocale(),
    getDocumentByCode(itaId),
  ]);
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

/**
 * ITA content-entry page (คู่มือการประเมิน 2569). For a given indicator code
 * (itaId — the `itaCode` in `ita_documents`) an admin composes the topic's
 * data components (องค์ประกอบด้านข้อมูล) in a bilingual Tiptap editor. The
 * body is upserted onto the post row linked by `posts.ita_id` — see
 * `saveItaPostContent` / `publishItaPost`. Like the other admin tools this
 * page is guarded: visitors without an admin session are sent to sign-in.
 */
export default async function ItaContentPage({
  params,
}: {
  params: Promise<{ itaId: string }>;
}) {
  const { itaId } = await params;
  const [dict, lang, session, doc, post] = await Promise.all([
    getDictionary(),
    getLocale(),
    getAdminSession(),
    getDocumentByCode(itaId),
    getPostByItaId(itaId),
  ]);

  if (!session) {
    // Send the visitor back to the editor they were trying to open.
    redirect(
      `${siteUrl("/auth/sign-in", lang)}?redirectTo=${encodeURIComponent(
        siteUrl(`/${itaId}`, lang)
      )}`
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
