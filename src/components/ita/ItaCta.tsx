import { Clock, Mail, MapPin, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/lib/config";
import { getLocalizedText } from "@/lib/i18n-utils";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

export function ItaCta({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const chips = [
    {
      icon: Phone,
      label: dict.cta.phoneLabel,
      value: SITE_CONFIG.contact.phone,
      href: `tel:${SITE_CONFIG.contact.phone}`,
    },
    {
      icon: Mail,
      label: dict.cta.emailLabel,
      value: SITE_CONFIG.contact.email,
      href: `mailto:${SITE_CONFIG.contact.email}`,
    },
    {
      icon: MapPin,
      label: dict.cta.addressLabel,
      value: getLocalizedText(SITE_CONFIG.contact.address, lang),
    },
    {
      icon: Clock,
      label: dict.cta.hoursLabel,
      value: getLocalizedText(SITE_CONFIG.contact.hours, lang),
    },
  ];

  return (
    <section id="contact" className="scroll-mt-28 bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20 lg:pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-navy px-6 py-16 text-white sm:px-12 lg:px-16">
          {/* Decorative layer */}
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="absolute -top-24 -right-16 size-80 rounded-full bg-primary/40 blur-3xl" />
            <div className="absolute -bottom-28 -left-16 size-72 rounded-full bg-gold/20 blur-3xl" />
          </div>

          <div className="relative">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold tracking-[0.2em] text-gold uppercase">
                {dict.cta.eyebrow}
              </p>
              <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
                {dict.cta.title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-white/70">
                {dict.cta.subtitle}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Button asChild size="lg" className="h-11 rounded-full bg-gold px-6 text-navy shadow-lg shadow-gold/20 hover:bg-gold/90">
                  <a href={`tel:${SITE_CONFIG.contact.phone}`}>
                    <Phone data-icon="inline-start" aria-hidden />
                    {dict.cta.primary}
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-11 rounded-full border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
                >
                  <a href={`mailto:${SITE_CONFIG.contact.email}`}>
                    <Mail data-icon="inline-start" aria-hidden />
                    {dict.cta.secondary}
                  </a>
                </Button>
              </div>
            </div>

            <dl className="mt-12 grid gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
              {chips.map((chip) => {
                const Icon = chip.icon;
                const content = (
                  <>
                    <dt className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-white/75 uppercase">
                      <Icon className="size-3.5 text-gold" aria-hidden />
                      {chip.label}
                    </dt>
                    <dd className="mt-1 text-sm font-medium break-words text-white">
                      {chip.value}
                    </dd>
                  </>
                );
                return chip.href ? (
                  <a
                    key={chip.label}
                    href={chip.href}
                    className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10 transition-colors hover:bg-white/10"
                  >
                    {content}
                  </a>
                ) : (
                  <div
                    key={chip.label}
                    className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10"
                  >
                    {content}
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
