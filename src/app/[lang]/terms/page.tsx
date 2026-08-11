import type { Metadata } from "next";

import { PolicyPage, type PolicySection } from "@/components/PolicyPage";
import { getDictionary, getLocale } from "@/i18n/request";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "/terms",
    title: dict.terms.title,
    description: dict.terms.subtitle,
  });
}

export default async function TermsPage() {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);

  const sections: PolicySection[] = dict.terms.sections.map((section) => ({
    title: section.title,
    body: section.body,
    bullets: section.bullets,
  }));

  return (
    <PolicyPage
      dict={dict}
      lang={lang}
      crumbs={[
        { label: dict.nav.home, href: `/${lang}#top` },
        { label: dict.footer.terms },
      ]}
      eyebrow={dict.terms.eyebrow}
      title={dict.terms.title}
      subtitle={dict.terms.subtitle}
      intro={dict.terms.intro}
      sections={sections}
    />
  );
}
