import type { Metadata } from "next";
import { Newspaper } from "lucide-react";

import { listPosts } from "@/app/actions/post-actions";
import { PostsManager } from "@/components/admin/posts/PostsManager";
import { getDictionary, getLocale } from "@/i18n/request";
import { getInternalUrlOptions } from "@/lib/data-service";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin/posts",
    title: dict.admin.posts.title,
    description: dict.admin.posts.subtitle,
  });
}

/**
 * Admin posts CRUD — `/admin/posts`. Full create / edit / delete for the
 * `posts` table (news / announcements / job postings): localized title,
 * excerpt and body, category, publish date, optional attachment and media
 * (cover image, gallery, video / YouTube). Every write is admin-guarded,
 * audit-logged (`POSTS`) and revalidates the public news feed.
 */
export default async function AdminPostsPage() {
  const [dict, lang, initialPosts] = await Promise.all([
    getDictionary(),
    getLocale(),
    listPosts(),
  ]);
  const internalUrlOptions = await getInternalUrlOptions(lang);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {dict.admin.posts.title}
      </p>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {dict.admin.posts.title}
        </h1>
        <p className="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground">
          <Newspaper className="size-4" aria-hidden />
          {initialPosts.length} {dict.admin.posts.countLabel}
        </p>
      </div>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {dict.admin.posts.subtitle}
      </p>

      <div className="mt-8">
        <PostsManager
          dict={dict}
          lang={lang}
          initialPosts={initialPosts}
          internalUrlOptions={internalUrlOptions}
        />
      </div>
    </div>
  );
}
