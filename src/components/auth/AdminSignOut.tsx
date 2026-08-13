"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { signOut, useSession } from "@/lib/auth-client";
import type { Dictionary } from "@/i18n/request";

/**
 * Admin sign-out control (mounted in the admin layout). Reads the session via
 * the shared `authClient` and signs out in place — the admin layout guard
 * then sends the visitor back to /login on the next navigation.
 */
export function AdminSignOut({ dict }: { dict: Dictionary }) {
  const router = useRouter();
  const t = dict.admin.login;
  const { data: session } = useSession();

  if (!session?.user) return null;

  async function handleSignOut() {
    await signOut();
    router.refresh();
  }

  return (
    <div className="flex items-center justify-end gap-3 border-b border-border/60 bg-muted/40 px-4 py-2 sm:px-6">
      <p className="truncate text-xs text-muted-foreground">
        {t.signedInAs.replace("{email}", session.user.email ?? "")}
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => void handleSignOut()}
        className="shrink-0"
      >
        <LogOut data-icon="inline-start" aria-hidden />
        {t.signOutLabel}
      </Button>
    </div>
  );
}
