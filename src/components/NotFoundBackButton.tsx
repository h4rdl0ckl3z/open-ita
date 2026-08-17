"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Back button for the 404 page — returns to the previous history entry and
 * falls back to the homepage when there is no referrer (direct visit).
 */
export function NotFoundBackButton({
  label,
  homeHref,
}: {
  label: string;
  homeHref: string;
}) {
  const router = useRouter();

  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => {
        if (window.history.length > 1) {
          router.back();
        } else {
          router.push(homeHref);
        }
      }}
    >
      <ArrowLeft data-icon="inline-start" aria-hidden />
      {label}
    </Button>
  );
}
