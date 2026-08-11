import Link from "next/link";
import { Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";

import { OrgLogo } from "./OrgLogo";
import { SITE_CONFIG } from "@/lib/config";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

export function Footer({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const year = new Date().getFullYear();
  const links = [
    { href: `/${lang}#top`, label: dict.nav.home },
    { href: `/${lang}/ita`, label: dict.nav.ita },
    { href: `/${lang}#documents`, label: dict.nav.documents },
    { href: `/${lang}/news`, label: dict.nav.news },
    { href: `/${lang}#contact`, label: dict.nav.contact },
  ];

  return (
    <footer className="bg-navy pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))] text-white/80 lg:pb-0">
      {/* Mobile bottom-nav bar is fixed — reserve its height (+ safe area) below lg. */}
      <div className="h-1 w-full bg-gradient-to-r from-gold via-gold/60 to-gold" />
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_0.9fr_1.1fr]">
        {/* About */}
        <div>
          <div className="flex items-center gap-3">
            <OrgLogo />
            <div className="leading-tight">
              <p className="font-bold text-white">{SITE_CONFIG.orgShort[lang]}</p>
              <p className="text-xs text-white/60">{SITE_CONFIG.orgName[lang]}</p>
            </div>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
            {dict.footer.aboutText}
          </p>
        </div>

        {/* Quick links */}
        <nav aria-label="Footer">
          <h3 className="font-heading text-sm font-semibold tracking-wide text-gold">
            {dict.footer.linksTitle}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  <span className="size-1 rounded-full bg-gold" aria-hidden />
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Related links */}
        <div>
          <h3 className="font-heading text-sm font-semibold tracking-wide text-gold">
            {dict.footer.resourcesTitle}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[SITE_CONFIG.externalLinks.nacc, SITE_CONFIG.externalLinks.itas].map(
              (link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                  >
                    <span className="size-1 rounded-full bg-gold" aria-hidden />
                    {link[lang]}
                    <ExternalLink className="size-3" aria-hidden />
                  </a>
                </li>
              ),
            )}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="font-heading text-sm font-semibold tracking-wide text-gold">
            {dict.footer.contactTitle}
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
              <span>{SITE_CONFIG.contact.address[lang]}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="size-4 shrink-0 text-gold" aria-hidden />
              <a href={`tel:${SITE_CONFIG.contact.phone}`} className="hover:text-white">
                {SITE_CONFIG.contact.phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="size-4 shrink-0 text-gold" aria-hidden />
              <a
                href={`mailto:${SITE_CONFIG.contact.email}`}
                className="hover:text-white"
              >
                {SITE_CONFIG.contact.email}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="size-4 shrink-0 text-gold" aria-hidden />
              <span>{SITE_CONFIG.contact.hours[lang]}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-white/50 sm:flex-row sm:px-6">
          <p>
            © {year} {SITE_CONFIG.orgName[lang]} — {dict.footer.rights}
          </p>
          <p>{dict.footer.credit}</p>
        </div>
      </div>
    </footer>
  );
}
