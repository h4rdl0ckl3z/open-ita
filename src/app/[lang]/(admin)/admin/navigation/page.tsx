import type { Metadata } from "next";

import { NavigationManager } from "@/components/admin/navigation/NavigationManager";
import { getDictionary, getLocale } from "@/i18n/request";
import {
  getInternalUrlOptions,
  getNavItemsForAdmin,
} from "@/lib/data-service";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin/navigation",
    title: dict.admin.navigation.title,
    description: dict.admin.navigation.subtitle,
  });
}

/**
 * Admin editor for the DB-backed main menu (`sys_navigation`, refactorCode/
 * schema.md §1). The header, footer, bottom nav and sitemap render this tree
 * via `getSiteNavLinks()` (falling back to the static `getNavLinks()` when
 * the table is empty), so every save here is live on the public site. The
 * interactive tree + bilingual form live in NavigationManager; guarded by the
 * admin layout.
 */
export default async function NavigationAdminPage() {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  const [items, internalUrlOptions] = await Promise.all([
    getNavItemsForAdmin(),
    getInternalUrlOptions(lang),
  ]);
  const t = dict.admin.navigation;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {t.title}
      </p>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {t.title}
        </h1>
      </div>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {t.subtitle}
      </p>

      <div className="mt-8">
        <NavigationManager
          dict={dict}
          items={items}
          internalUrlOptions={internalUrlOptions}
        />
      </div>
    </div>
  );
}
