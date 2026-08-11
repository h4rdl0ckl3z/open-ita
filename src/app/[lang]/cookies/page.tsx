import type { Metadata } from "next";

import { PolicyPage, type PolicySection } from "@/components/PolicyPage";
import { getDictionary, getLocale } from "@/i18n/request";
import { navUrl } from "@/lib/nav-url";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "/cookies",
    title: dict.cookies.title,
    description: dict.cookies.subtitle,
  });
}

export default async function CookiesPage() {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);

  const sections: PolicySection[] = dict.cookies.sections.map((section) => ({
    title: section.title,
    body: section.body,
    bullets: section.bullets,
  }));

  return (
    <PolicyPage
      crumbs={[
        { label: dict.nav.home, href: navUrl("home", lang) },
        { label: dict.footer.cookies },
      ]}
      eyebrow={dict.cookies.eyebrow}
      title={dict.cookies.title}
      subtitle={dict.cookies.subtitle}
      intro={dict.cookies.intro}
      sections={sections}
    />
  );
}
