"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";

/** Draft snapshot stored by the admin Tiptap editor before window.open. */
interface TiptapDraft {
  title: string;
  /** Pre-rendered HTML of the current locale (via renderTiptap). */
  html: string;
  lang: "th" | "en";
}

/** True after hydration — sessionStorage is only safe to read client-side. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function PreviewContent() {
  const hydrated = useHydrated();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  let draft: TiptapDraft | null = null;
  if (hydrated && id) {
    try {
      const raw = sessionStorage.getItem(`tp-preview-${id}`);
      if (raw) draft = JSON.parse(raw) as TiptapDraft;
    } catch {
      // Corrupt draft — fall through to the "not found" state below.
    }
  }

  if (!hydrated) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
        <p className="text-sm text-muted-foreground">Loading preview…</p>
      </main>
    );
  }
  if (!draft) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
        <p className="text-sm text-muted-foreground">
          No draft found — open this preview from the “full preview” button in
          the page editor.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <p className="text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase">
        {draft.lang === "th" ? "ภาษาไทย" : "English"}
      </p>
      <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {draft.title}
      </h1>
      <article className="prose-ita mt-6">
        {draft.html ? (
          <div dangerouslySetInnerHTML={{ __html: draft.html }} />
        ) : (
          <p className="text-sm text-muted-foreground">(empty content)</p>
        )}
      </article>
    </main>
  );
}

/**
 * Draft-aware full-screen preview for Tiptap pages. The admin editor stashes
 * the unsaved content (rendered via `renderTiptap`) in sessionStorage and
 * opens this route in a new tab, so it shows the current draft — not the
 * saved DB row.
 */
export default function TiptapPagePreviewPage() {
  return (
    <Suspense fallback={null}>
      <PreviewContent />
    </Suspense>
  );
}
