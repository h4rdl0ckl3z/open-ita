import type { Metadata } from "next";

import { PageHeader } from "@/components/PageHeader";
import { PushNotifications } from "@/components/PushNotifications";
import { getDictionary, getLocale } from "@/i18n/request";
import { navUrl } from "@/lib/nav-url";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "/notifications",
    title: dict.push.pageTitle,
    description: dict.push.pageSubtitle,
  });
}

/**
 * Web Push notifications page (PWA demo): subscribe, unsubscribe and send a
 * test notification. The heavy lifting lives in the client
 * PushNotifications component + the server actions in `src/app/actions.ts`.
 */
export default async function NotificationsPage() {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);

  return (
    <>
      <PageHeader
        crumbs={[
          { label: dict.nav.home, href: navUrl("home", lang) },
          { label: dict.push.pageTitle },
        ]}
        eyebrow={dict.push.eyebrow}
        title={dict.push.pageTitle}
        subtitle={dict.push.pageSubtitle}
      />
      <section className="bg-background">
        <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 lg:py-16">
          <PushNotifications dict={dict} lang={lang} />
        </div>
      </section>
    </>
  );
}
