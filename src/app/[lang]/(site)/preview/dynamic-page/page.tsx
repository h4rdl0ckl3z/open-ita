"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";

import { PageRenderer } from "@/components/builder/page-renderer";

/** Draft snapshot stored by the admin editor before window.open. */
interface DynamicDraft {
  title: string;
  layoutNodes: string;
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

  let draft: DynamicDraft | null = null;
  if (hydrated && id) {
    try {
      const raw = sessionStorage.getItem(`dp-preview-${id}`);
      if (raw) draft = JSON.parse(raw) as DynamicDraft;
    } catch {
      // Corrupt draft — fall through to the "not found" state below.
    }
  }

  if (!hydrated) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <p className="text-sm text-muted-foreground">Loading preview…</p>
      </main>
    );
  }
  if (!draft) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <p className="text-sm text-muted-foreground">
          No draft found — open this preview from the “full preview” button in
          the page editor.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {draft.title}
      </h1>
      <div className="mt-6">
        <PageRenderer serializedState={draft.layoutNodes} />
      </div>
    </main>
  );
}

/**
 * Draft-aware full-screen preview for Craft.js (dynamic) pages. The admin
 * editor stashes the unsaved layout in sessionStorage and opens this route
 * in a new tab, so it shows the current draft — not the saved DB row.
 */
export default function DynamicPagePreviewPage() {
  return (
    <Suspense fallback={null}>
      <PreviewContent />
    </Suspense>
  );
}
