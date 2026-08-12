import type { Dictionary } from "@/i18n/request";

export function ItaProcess({ dict }: { dict: Dictionary }) {
  return (
    <section id="process" className="bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground dark:text-gold uppercase">
            {dict.process.eyebrow}
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {dict.process.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            {dict.process.subtitle}
          </p>
        </div>

        <ol className="mt-14 grid gap-10 md:grid-cols-2 md:gap-x-8 lg:grid-cols-4 lg:gap-6">
          {dict.process.steps.map((step, index) => (
            <li key={step.title} className="relative">
              <div className="mb-5 flex items-center gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary font-heading text-base font-bold text-primary-foreground shadow-md shadow-primary/25">
                  {index + 1}
                </span>
                {index < dict.process.steps.length - 1 && (
                  <span
                    aria-hidden
                    className="hidden h-px flex-1 bg-gradient-to-r from-primary/40 to-border lg:block"
                  />
                )}
              </div>
              <h3 className="font-heading text-lg font-semibold text-foreground">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {step.desc}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
