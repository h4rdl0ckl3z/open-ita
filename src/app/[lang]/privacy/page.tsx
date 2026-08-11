import type { Metadata } from "next";

import { PolicyPage, type PolicySection } from "@/components/PolicyPage";
import { getDictionary, getLocale } from "@/i18n/request";
import { navUrl } from "@/lib/nav-url";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "/privacy",
    title: dict.privacy.title,
    description: dict.privacy.subtitle,
  });
}

export default async function PrivacyPage() {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);

  const sections: PolicySection[] = dict.privacy.sections.map((section) => ({
    title: section.title,
    body: section.body,
    bullets: section.bullets,
  }));

  return (
    <PolicyPage
      crumbs={[
        { label: dict.nav.home, href: navUrl("home", lang) },
        { label: dict.footer.privacy },
      ]}
      eyebrow={dict.privacy.eyebrow}
      title={dict.privacy.title}
      subtitle={dict.privacy.subtitle}
      intro={dict.privacy.intro}
      sections={sections}
    />
  );
}
