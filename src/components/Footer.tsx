import Link from "next/link";
import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  type LucideIcon,
} from "lucide-react";

import { AccessibilityControls } from "./AccessibilityControls";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { OrgLogo } from "./OrgLogo";
import { ThemeToggle } from "./ThemeToggle";
import { SITE_CONFIG } from "@/lib/config";
import { getOrgStats } from "@/lib/data-service";
import { getLocalizedText } from "@/lib/i18n-utils";
import type { NavLink } from "@/lib/nav-link";
import { navUrl, policyUrl, siteUrl } from "@/lib/nav-url";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

// lucide-react 1.x removed brand icons, so social links use either a generic
// icon (LINE → chat bubble) or a compact letter glyph badge.
const SOCIAL_META: Record<
  keyof typeof SITE_CONFIG.social,
  { Icon?: LucideIcon; glyph?: string }
> = {
  facebook: { glyph: "f" },
  line: { Icon: MessageCircle },
  youtube: { glyph: "▶" },
  x: { glyph: "X" },
};

/** Site statistics strip — pulls live figures via the data service. */
async function FooterStats({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const stats = await getOrgStats();
  const nf = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US");

  const items = [
    { label: dict.footer.stats.indicators, value: nf.format(stats.indicatorsTotal) },
    { label: dict.footer.stats.documents, value: nf.format(stats.documentsTotal) },
    { label: dict.footer.stats.downloads, value: nf.format(stats.downloadsTotal) },
    { label: dict.footer.stats.score, value: `${nf.format(stats.transparencyScore)}/100` },
  ];

  return (
    <div className="border-t border-white/10">
      <dl className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-px px-4 py-8 sm:px-6 md:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="px-4 py-2 text-center">
            <dt className="text-[11px] font-medium tracking-wide text-white/70 uppercase">
              {item.label}
            </dt>
            <dd className="mt-1 font-heading text-2xl font-bold text-gold">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Footer({
  dict,
  lang,
  navLinks,
}: {
  dict: Dictionary;
  lang: Locale;
  /** Main menu — resolved by the layout from `sys_navigation`. */
  navLinks: NavLink[];
}) {
  const year = new Date().getFullYear();
  // Quick links come from the shared nav (single source of truth) — dropdown
  // children (the ITA submenu) are flattened so every destination is listed:
  // Home, e-Services, ITA Portal, ITA Documents, ITA Reports, News, Contact.
  const links = navLinks.flatMap((link) =>
    link.children?.length ? link.children : [link],
  );
  const policyLinks = [
    { href: policyUrl(lang, "sitemap"), label: dict.footer.sitemap },
    { href: policyUrl(lang, "privacy"), label: dict.footer.privacy },
    { href: policyUrl(lang, "terms"), label: dict.footer.terms },
    { href: policyUrl(lang, "cookies"), label: dict.footer.cookies },
  ];

  return (
    <footer className="bg-navy pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))] text-white/80 lg:pb-0">
      {/* Utility bar — mirrors the header: accessibility, theme and language
          controls on a bordered strip above the main footer content. Wraps
          onto a second row on very narrow screens (≤360px) instead of
          overflowing. */}
      <div className="border-b border-white/10 bg-white/5">
        <div className="mx-auto flex min-h-11 w-full max-w-6xl flex-wrap items-center justify-end gap-x-2.5 gap-y-2 px-4 py-2 sm:px-6">
          <AccessibilityControls dict={dict} variant="navy" />
          <span className="h-5 w-px bg-white/15" aria-hidden />
          <ThemeToggle dict={dict} variant="navy" />
          <span className="h-5 w-px bg-white/15" aria-hidden />
          <LanguageSwitcher currentLang={lang} dict={dict} variant="navy" />
        </div>
      </div>

      {/* Mobile bottom-nav bar is fixed — reserve its height (+ safe area) below lg. */}
      <div className="h-1 w-full bg-gradient-to-r from-gold via-gold/60 to-gold" />
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_0.9fr_1.1fr]">
        {/* About */}
        <div>
          <div className="flex items-center gap-3">
            <OrgLogo />
            <div className="leading-tight">
              <p className="font-bold text-white">{getLocalizedText(SITE_CONFIG.orgShort, lang)}</p>
              <p className="text-xs text-white/70">{getLocalizedText(SITE_CONFIG.orgName, lang)}</p>
            </div>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
            {dict.footer.aboutText}
          </p>
          {/* Social media links */}
          <ul className="mt-5 flex gap-2">
            {(Object.keys(SITE_CONFIG.social) as (keyof typeof SITE_CONFIG.social)[]).map(
              (key) => {
                const { Icon, glyph } = SOCIAL_META[key];
                return (
                  <li key={key}>
                    <a
                      href={SITE_CONFIG.social[key].url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={dict.footer.social[key]}
                      title={dict.footer.social[key]}
                      className="inline-flex size-10 items-center justify-center rounded-full bg-white/10 font-heading text-sm font-bold text-white/80 transition-colors hover:bg-gold hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                    >
                      {Icon ? (
                        <Icon className="size-4" aria-hidden />
                      ) : (
                        <span aria-hidden>{glyph}</span>
                      )}
                    </a>
                  </li>
                );
              },
            )}
          </ul>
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
            <li>
              <Link
                href={navUrl("gallery", lang)}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
              >
                <span className="size-1 rounded-full bg-gold" aria-hidden />
                {dict.footer.gallery}
              </Link>
            </li>
            <li>
              <Link
                href={siteUrl("/notifications", lang)}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
              >
                <span className="size-1 rounded-full bg-gold" aria-hidden />
                {dict.footer.notifications}
              </Link>
            </li>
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
                    {getLocalizedText(link, lang)}
                    <ExternalLink className="size-3" aria-hidden />
                  </a>
                </li>
              ),
            )}
          </ul>
        </div>

        {/* Contact + location map */}
        <div>
          <h3 className="font-heading text-sm font-semibold tracking-wide text-gold">
            {dict.footer.contactTitle}
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
              <span>{getLocalizedText(SITE_CONFIG.contact.address, lang)}</span>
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
              <span>{getLocalizedText(SITE_CONFIG.contact.hours, lang)}</span>
            </li>
          </ul>
          {/* Location map (OpenStreetMap embed — no external trackers) */}
          <div className="mt-5 overflow-hidden rounded-xl ring-1 ring-white/15">
            <iframe
              src={SITE_CONFIG.mapEmbedUrl}
              title={dict.footer.map}
              className="h-40 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>

      {/* Site statistics (Gov Web 3.0 homepage architecture) */}
      <FooterStats dict={dict} lang={lang} />

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-white/70 sm:flex-row sm:px-6">
          <p>
            © {year} {getLocalizedText(SITE_CONFIG.orgName, lang)} — {dict.footer.rights}
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            {policyLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <p>{dict.footer.credit}</p>
        </div>
      </div>
    </footer>
  );
}
