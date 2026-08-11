import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface Breadcrumb {
  label: string;
  href?: string;
}

export function PageHeader({
  crumbs,
  eyebrow,
  title,
  subtitle,
}: {
  crumbs: Breadcrumb[];
  eyebrow?: string;
  title: string;
  subtitle: string;
}) {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      {/* Decorative layer */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 right-0 size-80 rounded-full bg-primary/40 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 size-72 rounded-full bg-gold/20 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.08)_1px,transparent_0)] bg-[size:30px_30px]" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-white/75">
            {crumbs.map((crumb, index) => (
              <li
                key={`${crumb.label}-${index}`}
                className="flex min-w-0 items-center gap-1.5"
              >
                {crumb.href ? (
                  <Link
                    href={crumb.href}
                    className="max-w-[13rem] truncate transition-colors hover:text-gold sm:max-w-none sm:overflow-visible sm:whitespace-normal"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    aria-current="page"
                    className="max-w-[13rem] truncate font-medium text-white/90 sm:max-w-none sm:overflow-visible sm:whitespace-normal"
                  >
                    {crumb.label}
                  </span>
                )}
                {index < crumbs.length - 1 && (
                  <ChevronRight className="size-3.5 shrink-0" aria-hidden />
                )}
              </li>
            ))}
          </ol>
        </nav>
        {eyebrow && (
          <p className="mt-6 text-xs font-bold tracking-[0.2em] text-gold uppercase">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/70">
          {subtitle}
        </p>
      </div>
    </section>
  );
}
