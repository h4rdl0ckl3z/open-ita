"use client";

import { SidebarTrigger, useSidebar } from "@/components/admin/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/**
 * Sidebar toggle for the admin breadcrumb bars (desktop + mobile). The icon
 * mirrors the real sidebar state — `PanelLeftClose` while expanded (click to
 * collapse) and `PanelLeftOpen` while collapsed (click to expand) — and the
 * aria-label / title / tooltip text follows the same state ("collapse menu"
 * vs "expand menu"), so the button is self-explanatory on every screen size.
 */
export function SidebarToggle({
  collapseLabel,
  expandLabel,
  className,
}: {
  collapseLabel: string;
  expandLabel: string;
  className?: string;
}) {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const label = collapsed ? expandLabel : collapseLabel;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger
          render={
            <SidebarTrigger
              aria-label={label}
              title={label}
              className={className}
            />
          }
        />
        <TooltipContent side="bottom" align="start">
          {label}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
