"use client";

import { useState, useTransition } from "react";
import { Eye, EyeOff } from "lucide-react";

import { toggleDynamicPagePublish } from "@/app/actions/dynamic-page-actions";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/i18n/request";

/**
 * Publish/draft toggle for one dynamic page row in the admin list. Calls
 * `toggleDynamicPagePublish` (admin-guarded server action, audit logged);
 * the badge re-renders via revalidation.
 */
export function PublishToggle({
  dict,
  slug,
  isPublished,
}: {
  dict: Dictionary;
  slug: string;
  isPublished: boolean;
}) {
  const t = dict.admin.dynamicPageEditor;
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <span className="flex shrink-0 items-center gap-2">
      {error && <span className="text-xs text-destructive">{error}</span>}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-9 text-muted-foreground hover:text-primary"
        aria-label={isPublished ? t.publishedNo : t.publishedYes}
        title={isPublished ? t.publishedNo : t.publishedYes}
        disabled={pending}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          startTransition(async () => {
            const result = await toggleDynamicPagePublish(slug, !isPublished);
            if (!result.ok) setError(result.error);
          });
        }}
      >
        {isPublished ? (
          <Eye className="size-4" aria-hidden />
        ) : (
          <EyeOff className="size-4" aria-hidden />
        )}
      </Button>
    </span>
  );
}
