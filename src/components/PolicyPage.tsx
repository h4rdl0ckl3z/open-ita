import { PageHeader, type Breadcrumb } from "./PageHeader";

export interface PolicySection {
  title: string;
  body: string;
  bullets?: string[];
}

/**
 * Shared content shell for legal pages (Privacy Policy, Terms of Use, Cookie
 * Policy). Renders the PageHeader and dictionary-driven sections only — the
 * site chrome (demo banner, header, main, footer) lives in the root layout.
 */
export function PolicyPage({
  crumbs,
  eyebrow,
  title,
  subtitle,
  intro,
  sections,
}: {
  crumbs: Breadcrumb[];
  eyebrow: string;
  title: string;
  subtitle: string;
  intro?: string;
  sections: PolicySection[];
}) {
  return (
    <>
      <PageHeader
        crumbs={crumbs}
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
      />

      <section className="bg-background">
        <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 lg:py-16">
          {intro && (
            <p className="rounded-2xl border border-primary/20 bg-primary/5 px-5 py-4 text-sm leading-relaxed text-foreground sm:text-base">
              {intro}
            </p>
          )}
          <div className="mt-8 space-y-8">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="font-heading text-lg font-bold text-foreground sm:text-xl">
                  {section.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {section.body}
                </p>
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex gap-2.5">
                        <span
                          aria-hidden
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-gold"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
