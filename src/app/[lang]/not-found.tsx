import Link from "next/link";
import { Compass, Home, MapPin } from "lucide-react";

import { NotFoundBackButton } from "@/components/NotFoundBackButton";
import { Button } from "@/components/ui/button";
import { getDictionary, getLocale } from "@/i18n/request";
import { navUrl } from "@/lib/nav-url";

/**
 * 404 page (per-locale). Modern composition: animated layered background
 * (gradient tint + masked grid + glowing blobs + floating dots), a gradient
 * 404 with a soft glow, staggered entrance animations (tw-animate-css) and a
 * glass action card. Pure CSS animation — no client JS on the page itself.
 */
export default async function NotFound() {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);

  return (
    <main className="relative flex min-h-[85vh] flex-col items-center justify-center overflow-hidden bg-background px-4 py-24">
      {/* ---- Animated layered background ---- */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/* Base tint */}
        <div className="absolute inset-0 bg-gradient-to-b from-navy/10 via-background to-background dark:from-navy/25" />

        {/* Masked grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:52px_52px] opacity-40 [mask-image:radial-gradient(ellipse_65%_60%_at_50%_35%,black,transparent)]" />

        {/* Glowing blobs */}
        <div className="absolute -top-28 left-[12%] size-80 animate-float-slow rounded-full bg-primary/25 blur-3xl" />
        <div className="absolute -bottom-36 right-[8%] size-96 animate-float rounded-full bg-gold/25 blur-3xl" />
        <div className="absolute top-[28%] right-[24%] size-44 animate-float-slow rounded-full bg-navy/20 blur-2xl dark:bg-primary/15" />

        {/* Floating dots */}
        <div className="absolute top-[20%] left-[18%] size-3 animate-glow-pulse rounded-full bg-primary/50" />
        <div className="absolute top-[30%] right-[14%] size-2 animate-bounce rounded-full bg-gold/60" />
        <div className="absolute bottom-[26%] left-[20%] size-2.5 animate-ping rounded-full bg-primary/40" />
        <div className="absolute bottom-[32%] right-[28%] size-2 animate-glow-pulse rounded-full bg-gold/50" />
      </div>

      {/* ---- Content ---- */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <span className="inline-flex size-16 animate-in zoom-in-95 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/25 duration-500 backdrop-blur">
          <Compass className="size-8 animate-spin-slow" aria-hidden />
        </span>

        <p className="mt-8 animate-in slide-in-from-bottom-4 fade-in-0 duration-700 bg-gradient-to-r from-primary via-gold to-primary bg-clip-text font-heading text-[clamp(6rem,18vw,11rem)] leading-none font-bold tracking-tight text-transparent drop-shadow-[0_0_45px_color-mix(in_oklab,var(--color-primary)_45%,transparent)]">
          404
        </p>

        <h1 className="mt-4 animate-in slide-in-from-bottom-4 fade-in-0 duration-700 delay-100 font-heading text-2xl font-bold text-foreground sm:text-3xl">
          {dict.common.notFoundTitle}
        </h1>

        <p className="mt-3 max-w-md animate-in slide-in-from-bottom-4 fade-in-0 duration-700 delay-200 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {dict.common.notFoundDesc}
        </p>

        <div className="mt-10 w-full max-w-md animate-in slide-in-from-bottom-4 fade-in-0 duration-700 delay-300 rounded-2xl border border-border/60 bg-card/70 p-4 shadow-lg shadow-navy/5 backdrop-blur-md sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild className="flex-1">
              <Link href={navUrl("home", lang)}>
                <Home data-icon="inline-start" aria-hidden />
                {dict.nav.home}
              </Link>
            </Button>
            <NotFoundBackButton
              label={dict.common.notFoundBack}
              homeHref={navUrl("home", lang)}
            />
          </div>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5" aria-hidden />
            {lang === "th"
              ? "URL ที่ป้อนอาจมีการเปลี่ยนแปลงหรือย้ายหน้า — ตรวจสอบอีกครั้ง"
              : "The address may have moved or changed — please double-check the URL"}
          </p>
        </div>
      </div>
    </main>
  );
}
