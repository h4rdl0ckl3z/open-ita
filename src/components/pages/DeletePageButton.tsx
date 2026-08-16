"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";

import { deletePage } from "@/app/actions/page-actions";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/i18n/request";

/**
 * Delete button for one Tiptap page row in the admin list. Confirms before
 * deleting, then calls `deletePage` (admin-guarded server action, audit
 * logged); the page list re-renders via the revalidated server component.
 */
export function DeletePageButton({
  dict,
  slug,
}: {
  dict: Dictionary;
  slug: string;
}) {
  const t = dict.admin.pageEditor;
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <span className="flex shrink-0 items-center gap-2">
      {error && <span className="text-xs text-destructive">{error}</span>}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-9 text-muted-foreground hover:text-destructive"
        aria-label={`${t.deletePage}: ${slug}`}
        title={t.deletePage}
        disabled={pending}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          if (!window.confirm(t.deleteConfirm)) return;
          startTransition(async () => {
            const result = await deletePage(slug);
            if (!result.ok) setError(result.error);
          });
        }}
      >
        <Trash2 className="size-4" aria-hidden />
      </Button>
    </span>
  );
}
