import { getOrgStats } from "@/lib/data-service";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/**
 * Homepage stats band (Gov Web 3.0 homepage architecture — the bold gold
 * strip right under the hero). Live figures pulled through the data layer,
 * formatted for the active locale. Reuses the `hero.stat*` dictionary keys
 * so the numbers always read in the user's language.
 */
export async function HomeStats({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const stats = await getOrgStats();
  const nf = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US");

  const items = [
    { label: dict.hero.statIndicators, value: nf.format(stats.indicatorsTotal) },
    { label: dict.hero.statDocuments, value: nf.format(stats.documentsTotal) },
    { label: dict.hero.statDownloads, value: nf.format(stats.downloadsTotal) },
    {
      label: dict.hero.statScore,
      value: `${nf.format(stats.transparencyScore)}/100`,
    },
  ];

  return (
    // The <dl> carries the band's semantics — no aria-label needed (a single
    // stat label would misname the whole band for screen readers).
    <section className="bg-gold">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <dl className="grid grid-cols-2 gap-px overflow-hidden bg-navy/10 md:grid-cols-4">
          {items.map((item) => (
            <div key={item.label} className="bg-gold px-4 py-7 text-center sm:py-8">
              <dt className="text-[11px] font-bold tracking-wide text-navy/70 uppercase sm:text-xs">
                {item.label}
              </dt>
              <dd className="mt-1.5 font-heading text-2xl font-bold tabular-nums text-navy sm:text-3xl">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
