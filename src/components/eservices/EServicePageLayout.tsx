/**
 * OpenITA — Shared layout for e-service detail pages.
 *
 * Wraps the common loading / error / empty / content skeleton so each
 * service page only needs to provide its data, title, icon, and
 * render-function — not the entire page chrome.
 */
"use client";

import type { ReactNode } from "react";
import { type LucideIcon, RefreshCw, AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// ---------------------------------------------------------------------------
// Translations
// ---------------------------------------------------------------------------

interface PageTranslations {
  refresh: string;
  loading: string;
  error: string;
  retry: string;
  empty: string;
}

export const PAGE_TH: PageTranslations = {
  refresh: "รีเฟรช",
  loading: "กำลังโหลด...",
  error: "ไม่สามารถโหลดข้อมูลได้",
  retry: "ลองใหม่",
  empty: "", // each page provides its own empty text
};

export const PAGE_EN: PageTranslations = {
  refresh: "Refresh",
  loading: "Loading...",
  error: "Unable to load data",
  retry: "Retry",
  empty: "",
};

// ---------------------------------------------------------------------------
// Layout component
// ---------------------------------------------------------------------------

export interface EServicePageLayoutProps {
  /** Page title (shown in header). */
  title: string;
  /** Optional subtitle (shown below title). */
  subtitle?: string;
  /** Lucide icon for the empty state. */
  emptyIcon: LucideIcon;
  /** Whether data is currently loading. */
  loading: boolean;
  /** Error message (null = no error). */
  error: string | null;
  /** The fetched data array. */
  data: unknown[];
  /** Empty-state message (overrides PAGE_TH/PAGE_EN empty). */
  emptyMessage: string;
  /** Called when the refresh button is clicked. */
  onRefresh: () => void;
  /** i18n translations (PAGE_TH or PAGE_EN). */
  t: PageTranslations;
  /** The actual page content to render when data is loaded. */
  children: ReactNode;
}

export function EServicePageLayout({
  title,
  subtitle,
  emptyIcon: EmptyIcon,
  loading,
  error,
  data,
  emptyMessage,
  onRefresh,
  t,
  children,
}: EServicePageLayoutProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-lg font-bold">{title}</h2>
          {subtitle && (
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={loading}
        >
          <RefreshCw
            className={`size-4 mr-1.5 ${loading ? "animate-spin" : ""}`}
          />
          {t.refresh}
        </Button>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="rounded-2xl border bg-card p-10 text-center text-sm text-muted-foreground">
          {t.loading}
        </div>
      ) : /* Error */
      error ? (
        <Card>
          <CardContent className="flex items-center gap-3 p-6">
            <AlertTriangle className="size-5 text-destructive" />
            <div>
              <p className="font-medium">{t.error}</p>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              className="ml-auto"
            >
              {t.retry}
            </Button>
          </CardContent>
        </Card>
      ) : /* Empty */
      data.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
          <EmptyIcon className="mx-auto size-8 text-muted-foreground/50" />
          <p className="mt-3 font-medium">{emptyMessage}</p>
        </div>
      ) : (
        /* Content */
        children
      )}
    </div>
  );
}
