"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Download, FileImage, Loader2, Trash2, X } from "lucide-react";

import {
  deleteMediaFile,
  listMediaFiles,
  type MediaTypeFilter,
} from "@/app/actions/media-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { MediaFileRow } from "@/db/schema/files";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";

/** Human-readable byte size. */
function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Recent uploads panel (`/admin/settings`) — lists the `media_files`
 * metadata rows newest first with a download link (the public file URL) and
 * a delete action that removes the object from the active storage backend
 * (local disk or S3) plus the metadata row, audit-logged server-side.
 */
export function MediaFilesPanel({
  dict,
  lang,
  initialFiles,
}: {
  dict: Dictionary;
  lang: Locale;
  initialFiles: MediaFileRow[];
}) {
  const t = dict.admin.siteSettings;
  const router = useRouter();
  const [files, setFiles] = useState<MediaFileRow[]>(initialFiles);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Type + date-range filters — re-fetch from the server when they change.
  const [filters, setFilters] = useState<{
    type: MediaTypeFilter;
    from: string;
    to: string;
  }>({ type: "all", from: "", to: "" });
  const [loading, setLoading] = useState(false);

  const localDateStr = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };
  const daysAgo = (n: number) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return localDateStr(d);
  };
  const todayStr = localDateStr(new Date());
  const quickRanges = [
    { key: "today", label: t.quickToday, from: todayStr, to: todayStr },
    { key: "7d", label: t.quick7Days, from: daysAgo(6), to: todayStr },
    { key: "30d", label: t.quick30Days, from: daysAgo(29), to: todayStr },
  ];

  const activeFilters =
    filters.type !== "all" || Boolean(filters.from) || Boolean(filters.to);

  async function applyFilters(next: typeof filters) {
    setFilters(next);
    setLoading(true);
    setError(null);
    try {
      const rows = await listMediaFiles(next);
      setFiles(rows);
    } catch {
      setError(t.mediaLoadFailed);
    } finally {
      setLoading(false);
    }
  }

  function clearFilters() {
    void applyFilters({ type: "all", from: "", to: "" });
  }

  async function handleDelete(file: MediaFileRow) {
    if (!window.confirm(t.mediaDeleteConfirm.replace("{name}", file.fileName))) {
      return;
    }
    setBusyId(file.id);
    setError(null);
    const result = await deleteMediaFile(file.id);
    setBusyId(null);
    if (result.ok) {
      setFiles((current) => current.filter((f) => f.id !== file.id));
      router.refresh();
    } else {
      setError(result.error ?? t.mediaDeleteFailed);
    }
  }

  const df = new Intl.DateTimeFormat(lang === "en" ? "en-US" : "th-TH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2">
        <FileImage className="size-4 text-muted-foreground" aria-hidden />
        <h2 className="font-heading text-sm font-bold text-foreground">
          {t.mediaTitle}
        </h2>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {t.mediaSubtitle}
      </p>

      {/* Filter bar — file type + upload date range (quick presets like the
          audit-logs / posts pages) */}
      <div className="mt-4 grid gap-3 rounded-xl border border-border bg-muted/20 p-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            {t.mediaTypeFilter}
          </Label>
          <Select
            value={filters.type}
            onValueChange={(value) =>
              void applyFilters({ ...filters, type: (value ?? "all") as MediaTypeFilter })
            }
          >
            <SelectTrigger className="h-9 w-full" aria-label={t.mediaTypeFilter}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t.mediaTypeAll}</SelectItem>
              <SelectItem value="image">{t.mediaTypeImage}</SelectItem>
              <SelectItem value="pdf">{t.mediaTypePdf}</SelectItem>
              <SelectItem value="other">{t.mediaTypeOther}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            {t.mediaFromLabel}
          </Label>
          <Input
            type="date"
            value={filters.from}
            onChange={(e) =>
              void applyFilters({ ...filters, from: e.target.value })
            }
            className="h-9"
          />
        </div>

        <div>
          <Label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            {t.mediaToLabel}
          </Label>
          <Input
            type="date"
            value={filters.to}
            onChange={(e) =>
              void applyFilters({ ...filters, to: e.target.value })
            }
            className="h-9"
          />
        </div>

        <div className="flex flex-wrap items-end gap-1.5">
          {quickRanges.map((range) => {
            const isActive =
              filters.from === range.from && filters.to === range.to;
            return (
              <button
                key={range.key}
                type="button"
                aria-pressed={isActive}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? "border-gold/50 bg-gold/10 text-gold-foreground dark:text-gold"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                }`}
                onClick={() =>
                  void applyFilters({
                    ...filters,
                    from: range.from,
                    to: range.to,
                  })
                }
              >
                {range.label}
              </button>
            );
          })}
          {activeFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-1 inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <X className="size-3" aria-hidden />
              {t.mediaClear}
            </button>
          )}
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
        >
          {error}
        </p>
      )}

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            {loading && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
            {t.mediaResultCount.replace("{count}", String(files.length))}
          </span>
        </div>
        {files.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
            {activeFilters ? t.mediaFilterEmpty : t.mediaEmpty}
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  <th className="px-4 py-2.5">{t.mediaNameCol}</th>
                  <th className="px-4 py-2.5">{t.mediaTypeCol}</th>
                  <th className="px-4 py-2.5">{t.mediaSizeCol}</th>
                  <th className="px-4 py-2.5">{t.mediaUploadedCol}</th>
                  <th className="px-4 py-2.5 text-right">{t.mediaActionsCol}</th>
                </tr>
              </thead>
              <tbody>
                {files.map((file) => (
                  <tr
                    key={file.id}
                    className="border-b border-border last:border-0 hover:bg-muted/20"
                  >
                    <td className="max-w-[280px] px-4 py-2.5">
                      <p className="truncate font-medium text-foreground">
                        {file.fileName}
                      </p>
                      <p className="truncate font-mono text-xs text-muted-foreground">
                        {file.fileKey}
                      </p>
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge variant="outline" className="font-mono text-[11px]">
                        {file.fileType}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground">
                      {formatBytes(file.fileSize)}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground">
                      {df.format(new Date(file.createdAt))}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button asChild variant="outline" size="sm">
                          <a
                            href={file.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            title={t.mediaDownload}
                          >
                            <Download className="size-3.5" aria-hidden />
                            {t.mediaDownload}
                          </a>
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-8 text-muted-foreground hover:text-destructive"
                          disabled={busyId === file.id}
                          aria-label={t.mediaDelete}
                          onClick={() => handleDelete(file)}
                        >
                          <Trash2 className="size-4" aria-hidden />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
