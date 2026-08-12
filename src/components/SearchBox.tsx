"use client";

import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { navUrl } from "@/lib/nav-url";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

export type SearchTarget = "ita" | "news" | "egp";

const TARGETS: SearchTarget[] = ["ita", "news", "egp"];

/**
 * Header search box. Renders under a `<Suspense>` boundary in the Header so
 * static routes stay prerendered (see the `useSearchParams` docs).
 *
 * State lives in `SearchBoxInner`, keyed by `pathname + ?q=` — the official
 * "reset state when props change" pattern. This keeps the input in sync with
 * the URL (submit, back/forward, filter chips, language switch) without
 * `setState` calls in effects or during render.
 */
export function SearchBox({
  dict,
  className,
}: {
  dict: Dictionary;
  className?: string;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const lang: Locale = pathname.startsWith("/en") ? "en" : "th";
  const urlQuery = searchParams.get("q")?.trim() ?? "";
  const initialTarget: SearchTarget = pathname.includes("/news")
    ? "news"
    : pathname.includes("/e-gp")
      ? "egp"
      : "ita";

  return (
    <SearchBoxInner
      key={`${pathname}?${urlQuery}`}
      dict={dict}
      className={className}
      lang={lang}
      router={router}
      initialTarget={initialTarget}
      initialQuery={urlQuery}
    />
  );
}

function SearchBoxInner({
  dict,
  className,
  lang,
  router,
  initialTarget,
  initialQuery,
}: {
  dict: Dictionary;
  className?: string;
  lang: Locale;
  router: ReturnType<typeof useRouter>;
  initialTarget: SearchTarget;
  initialQuery: string;
}) {
  const [target, setTarget] = useState<SearchTarget>(initialTarget);
  const [query, setQuery] = useState(initialQuery);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = query.trim();
    if (!q) return;
    router.push(`${navUrl(target, lang)}?q=${encodeURIComponent(q)}`);
  }

  function handleClear() {
    // If the box mirrors an active ?q= from the URL, clearing must also drop
    // it — otherwise the results stay filtered with no visible query. When the
    // box holds only a draft (no URL query), just reset the draft in place.
    if (initialQuery !== "") {
      router.push(navUrl(target, lang));
      return;
    }
    setQuery("");
    inputRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // Esc clears the input and keeps focus (consistent across browsers).
    if (event.key === "Escape") {
      event.preventDefault();
      handleClear();
    }
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn(
        // h-10 (40px) keeps the interactive control close to the 44px touch
        // target guideline for mobile (Gov Web 3.0 / WCAG 2.1).
        "flex h-10 items-center overflow-hidden rounded-full border border-border bg-card/90 shadow-sm transition-colors hover:border-primary/40 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25",
        className,
      )}
    >
      {/* Target toggle: ITA documents or news — both states read as buttons. */}
      <div
        role="group"
        aria-label={dict.search.targetLabel}
        className="flex h-full shrink-0 items-center gap-0.5 pl-1.5"
      >
        {TARGETS.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setTarget(value)}
            aria-pressed={target === value}
            aria-label={
              value === "ita"
                ? dict.search.documents
                : value === "news"
                  ? dict.search.news
                  : dict.search.egp
            }
            className={cn(
              "h-6 cursor-pointer rounded-full px-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-1 focus-visible:outline-none",
              target === value
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {value === "ita"
              ? dict.search.tabDocuments
              : value === "news"
                ? dict.search.tabNews
                : dict.search.tabEgp}
          </button>
        ))}
      </div>

      <span className="mx-1.5 h-3.5 w-px shrink-0 bg-border" aria-hidden />

      <input
        ref={inputRef}
        // Deliberately `type="text"`, not `type="search"`: browsers render a
        // native clear (×) button on search inputs that `appearance: none`
        // can't reliably suppress everywhere (WebKit). Text inputs never get
        // one — the custom clear button below is the only ×. `enterKeyHint`
        // still gives mobile keyboards the search key.
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={dict.search.placeholder}
        aria-label={dict.search.label}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        className="h-full min-w-0 flex-1 bg-transparent px-1 text-sm text-foreground outline-none placeholder:text-muted-foreground"
      />

      {query && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={handleClear}
          aria-label={dict.search.clear}
          className="mx-0.5 shrink-0 rounded-full text-muted-foreground hover:text-foreground"
        >
          <X aria-hidden />
        </Button>
      )}

      {/* Full-height submit cap — flush with the pill, no floating circle. The
          form's focus-within ring is the focus indicator (this cap's own outline
          would be clipped by the pill's overflow-hidden). */}
      <button
        type="submit"
        aria-label={dict.search.submit}
        className="flex w-8 shrink-0 cursor-pointer items-center justify-center self-stretch bg-primary text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:outline-none"
      >
        <Search className="size-4" aria-hidden />
      </button>
    </form>
  );
}
