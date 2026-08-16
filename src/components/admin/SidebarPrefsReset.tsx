"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";

import { SIDEBAR_RESET_EVENT } from "@/components/admin/AdminKeyboardShortcuts";
import { Button } from "@/components/ui/button";
import { writeSidebarCollapsedCookie } from "@/lib/admin-sidebar-client";
import type { Dictionary } from "@/i18n/request";

/** localStorage key for the Configuration group (see AdminSidebar). */
const CONFIG_OPEN_KEY = "open-ita:admin-config-open";

/**
 * Reset control for the admin sidebar preferences (shown on /admin/settings).
 * Clears the collapse cookie and the Configuration-group localStorage value,
 * then refreshes so the sidebar renders with its defaults.
 */
export function SidebarPrefsReset({ dict }: { dict: Dictionary }) {
  const t = dict.admin.dashboard;
  const [state, setState] = useState<"idle" | "done">("idle");

  function handleReset() {
    try {
      writeSidebarCollapsedCookie(false);
      window.localStorage.removeItem(CONFIG_OPEN_KEY);
    } catch {
      // Storage unavailable — nothing persisted, nothing to clear.
    }
    // Tell the mounted sidebar to restore its in-memory state immediately.
    window.dispatchEvent(new CustomEvent(SIDEBAR_RESET_EVENT));
    setState("done");
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h3 className="font-heading text-base font-bold text-foreground">
          {t.sidebarPrefsTitle}
        </h3>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
          {t.sidebarPrefsDesc}
        </p>
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={handleReset}
        disabled={state === "done"}
        className="w-fit shrink-0"
      >
        <RotateCcw data-icon="inline-start" aria-hidden />
        {state === "done" ? t.sidebarPrefsResetDone : t.sidebarPrefsReset}
      </Button>
    </div>
  );
}
