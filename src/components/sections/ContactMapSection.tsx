import {
  Clock,
  Mail,
  MapPin,
  Phone,
  type LucideIcon,
} from "lucide-react";

import { SITE_CONFIG } from "@/lib/config";
import { getLocalizedText } from "@/lib/i18n-utils";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/**
 * Corporate homepage block — contact info + location map (Theme Engine
 * Phase 4, §8.3). Reuses `SITE_CONFIG.contact` and the OpenStreetMap embed
 * (no API key / no external trackers, same as the footer map).
 */
export async function ContactMapSection({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const t = dict.corporate.contact;

  const items: {
    icon: LucideIcon;
    label: string;
    value: string;
    href?: string;
  }[] = [
    {
      icon: MapPin,
      label: t.addressLabel,
      value: getLocalizedText(SITE_CONFIG.contact.address, lang),
    },
    {
      icon: Phone,
      label: t.phoneLabel,
      value: SITE_CONFIG.contact.phone,
      href: `tel:${SITE_CONFIG.contact.phone}`,
    },
    {
      icon: Mail,
      label: t.emailLabel,
      value: SITE_CONFIG.contact.email,
      href: `mailto:${SITE_CONFIG.contact.email}`,
    },
    {
      icon: Clock,
      label: t.hoursLabel,
      value: getLocalizedText(SITE_CONFIG.contact.hours, lang),
    },
  ];

  return (
    <section id="contact-map" className="scroll-mt-28 bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
            {t.eyebrow}
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {t.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            {t.subtitle}
          </p>
        </div>

        <div className="mt-10 grid items-stretch gap-6 lg:grid-cols-2">
          {/* Contact details */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <ul className="space-y-5">
              {items.map(({ icon: Icon, label, value, href }) => (
                <li key={label} className="flex items-start gap-3.5">
                  <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-4.5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      {label}
                    </p>
                    {href ? (
                      <a
                        href={href}
                        className="mt-0.5 block break-words text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-sm font-medium text-foreground">
                        {value}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <a
              href={`mailto:${SITE_CONFIG.contact.email}`}
              className="mt-8 inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Mail className="size-4" aria-hidden />
              {t.cta}
            </a>
          </div>

          {/* Location map — OpenStreetMap embed, no API key needed */}
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <iframe
              src={SITE_CONFIG.mapEmbedUrl}
              title={t.mapLabel}
              className="h-full min-h-72 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
