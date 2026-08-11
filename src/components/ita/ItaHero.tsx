import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Download,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { navUrl } from "@/lib/nav-url";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";
import type { OrgStats } from "@/types/open-ita";

function ScoreRing({ score }: { score: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const dash = (score / 100) * circumference;

  return (
    <div className="relative size-40" aria-hidden>
      <svg viewBox="0 0 120 120" className="size-full -rotate-90">
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="10"
        />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="var(--color-gold)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-heading text-4xl font-bold text-white">
          {score}
        </span>
        <span className="text-[10px] font-medium tracking-widest text-white/75 uppercase">
          / 100
        </span>
      </div>
    </div>
  );
}

export function ItaHero({
  dict,
  stats,
  lang,
}: {
  dict: Dictionary;
  stats: OrgStats;
  lang: Locale;
}) {
  const nf = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US");
  const trustPoints = [dict.hero.trust1, dict.hero.trust2, dict.hero.trust3];

  return (
    <section id="top" className="relative overflow-hidden bg-navy text-white">
      {/* Decorative layer */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -right-24 size-[30rem] rounded-full bg-primary/40 blur-3xl" />
        <div className="absolute -bottom-40 -left-24 size-[26rem] rounded-full bg-gold/20 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.08)_1px,transparent_0)] bg-[size:30px_30px]" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-16 sm:pb-20 lg:pt-24 lg:pb-24">
        <div className="grid items-center gap-10 sm:gap-14 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Copy */}
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-gold">
              <BadgeCheck className="size-3.5" aria-hidden />
              {dict.hero.badge}
            </p>
            <h1 className="mt-6 font-heading text-4xl leading-[1.15] font-bold tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
              {dict.hero.title}{" "}
              <span className="text-gold">{dict.hero.titleAccent}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
              {dict.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="h-11 rounded-full bg-gold px-6 text-navy shadow-lg shadow-gold/20 hover:bg-gold/90">
                <a href="#ita">
                  {dict.hero.ctaPrimary}
                  <ArrowRight data-icon="inline-end" aria-hidden />
                </a>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-11 rounded-full border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                <Link href={navUrl("ita", lang)}>
                  <Download data-icon="inline-start" aria-hidden />
                  {dict.hero.ctaSecondary}
                </Link>
              </Button>
            </div>

            <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-white/70">
              {trustPoints.map((point) => (
                <li key={point} className="flex items-center gap-2">
                  <ShieldCheck className="size-4 shrink-0 text-gold" aria-hidden />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          {/* Score card */}
          <div className="relative mx-auto w-full max-w-sm">
            <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-2xl shadow-black/30 backdrop-blur-sm sm:p-8">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-white/80">
                  {dict.hero.scoreLabel}
                </p>
                <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-bold tracking-wide text-gold">
                  {dict.hero.rating}
                </span>
              </div>
              <div className="mt-6 flex justify-center">
                <ScoreRing score={stats.transparencyScore} />
              </div>
              <p className="mt-4 text-center text-xs text-white/75">
                {dict.hero.scoreYear}
              </p>
              <div className="mt-6 border-t border-white/10 pt-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/60">{dict.hero.statIndicators}</span>
                  <span className="font-semibold text-white">
                    {nf.format(stats.indicatorsTotal)}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-white/60">{dict.hero.statDocuments}</span>
                  <span className="font-semibold text-white">
                    {nf.format(stats.documentsTotal)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats strip */}
        <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/10 sm:mt-16 lg:grid-cols-4">
          {[
            { label: dict.hero.statIndicators, value: stats.indicatorsTotal },
            { label: dict.hero.statDocuments, value: stats.documentsTotal },
            { label: dict.hero.statDownloads, value: stats.downloadsTotal },
            {
              label: dict.hero.statScore,
              value: `${stats.transparencyScore}/100`,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-navy/60 px-4 py-4 text-center sm:px-6 sm:py-5 sm:text-left"
            >
              <dt className="text-xs font-medium tracking-wide text-white/75 uppercase">
                {stat.label}
              </dt>
              <dd className="mt-1 font-heading text-xl font-bold text-gold sm:text-3xl">
                {typeof stat.value === "number" ? nf.format(stat.value) : stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
