"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CheckCircle2,
  FileUp,
  Plus,
  Save,
  Trash2,
  XCircle,
} from "lucide-react";

import { saveItaYearDocument } from "@/app/actions/ita-document";
import { InternalUrlPicker } from "@/components/admin/InternalUrlPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import type {
  InternalUrlOption,
  ItaYearAdminRecord,
} from "@/lib/data-service";
import type { ItaGroup, ItaStatus } from "@/types/ita";
import type { LocalizedText } from "@/types/open-ita";

type DocType = "upload" | "external_url";

const GROUP_KEYS: ItaGroup[] = ["basic", "procurement", "hr", "integrity"];
const STATUS_KEYS: ItaStatus[] = ["published", "preparing", "pending"];

/** One editable attachment (ita_documents) row in the form. */
interface AttachmentDraft {
  /** Stable client key so rows survive add/remove without index issues. */
  key: number;
  titleTh: string;
  titleEn: string;
  documentType: DocType;
  documentUrl: string;
  fileKey: string;
  fileSize: string;
  fileType: string;
  sortOrder: string;
}

/** Parse a numeric form field — empty → undefined, NaN → undefined. */
function toOptionalNumber(value: string): number | undefined {
  if (value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/**
 * Admin editor for one ITA year disclosure (refactorCode/schema.md §3).
 *
 * Edits the `ita_year` record (fiscal year, bilingual title, primary
 * document URL + type + storage key) and its `ita_documents` attachment
 * rows (bilingual titles, URLs, sizes, types, sort order). Saving calls
 * `saveItaYearDocument` — an admin-guarded upsert that replaces the
 * attachment set in the same transaction as the audit log.
 *
 * The year is the record's natural key: it is editable only when creating
 * (`isNew`), and frozen when editing an existing record.
 */
export function ItaYearEditor({
  dict,
  lang,
  itaCode,
  topicTitle,
  isNew,
  initialRecord,
  internalUrlOptions,
}: {
  dict: Dictionary;
  lang: Locale;
  /** Indicator code (O1–O41) this disclosure belongs to — read-only. */
  itaCode: string;
  topicTitle: LocalizedText;
  isNew: boolean;
  initialRecord: ItaYearAdminRecord | null;
  /** Searchable internal-URL choices (fixed routes + site pages). */
  internalUrlOptions: InternalUrlOption[];
}) {
  const t = dict.admin.itaYearEditor;
  const router = useRouter();

  const [year, setYear] = useState(
    initialRecord ? String(initialRecord.year) : "",
  );
  const [titleTh, setTitleTh] = useState(initialRecord?.title.th ?? "");
  const [titleEn, setTitleEn] = useState(initialRecord?.title.en ?? "");
  const [documentType, setDocumentType] = useState<DocType>(
    initialRecord?.documentType ?? "upload",
  );
  const [documentUrl, setDocumentUrl] = useState(
    initialRecord?.documentUrl ?? "",
  );
  const [fileKey, setFileKey] = useState(initialRecord?.fileKey ?? "");
  const [internalUrl, setInternalUrl] = useState(
    initialRecord?.internalUrl ?? "",
  );
  const [externalUrl, setExternalUrl] = useState(
    initialRecord?.externalUrl ?? "",
  );
  // Progress fields — stored on `ita_year` so the dashboard reads real
  // progress from the DB (falls back to derived values when unset).
  const [group, setGroup] = useState<ItaGroup | "">(
    initialRecord?.group ?? "",
  );
  const [status, setStatus] = useState<ItaStatus | "">(
    initialRecord?.status ?? "",
  );
  const [score, setScore] = useState(
    initialRecord?.score != null ? String(initialRecord.score) : "",
  );
  const [attachments, setAttachments] = useState<AttachmentDraft[]>(() =>
    (initialRecord?.documents ?? []).map((doc) => ({
      key: doc.id,
      titleTh: doc.title.th,
      titleEn: doc.title.en,
      documentType: doc.documentType,
      documentUrl: doc.documentUrl,
      fileKey: doc.fileKey ?? "",
      fileSize: doc.fileSize != null ? String(doc.fileSize) : "",
      fileType: doc.fileType ?? "",
      sortOrder: String(doc.sortOrder ?? 0),
    })),
  );

  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<{
    kind: "saved" | "error";
    message: string;
  } | null>(null);

  function updateAttachment(
    key: number,
    patch: Partial<AttachmentDraft>,
  ) {
    setAttachments((current) =>
      current.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    );
  }
  function addAttachment() {
    setAttachments((current) => [
      ...current,
      {
        key: Date.now() + current.length,
        titleTh: "",
        titleEn: "",
        documentType: "upload",
        documentUrl: "",
        fileKey: "",
        fileSize: "",
        fileType: "",
        sortOrder: String(current.length),
      },
    ]);
  }
  function removeAttachment(key: number) {
    setAttachments((current) => current.filter((row) => row.key !== key));
  }

  async function handleSave() {
    const parsedYear = Number(year);
    if (!Number.isInteger(parsedYear) || parsedYear <= 0) {
      setResult({ kind: "error", message: t.saveErrorLabel });
      return;
    }
    if (!documentUrl.trim()) {
      setResult({ kind: "error", message: t.saveErrorLabel });
      return;
    }

    setSaving(true);
    setResult(null);
    try {
      const response = await saveItaYearDocument({
        itaCode,
        year: parsedYear,
        title: { th: titleTh.trim(), en: titleEn.trim() },
        documentType,
        documentUrl: documentUrl.trim(),
        fileKey: fileKey.trim() || undefined,
        internalUrl: internalUrl.trim() || null,
        externalUrl: externalUrl.trim() || null,
        group: group === "" ? undefined : group,
        status: status === "" ? undefined : status,
        score: toOptionalNumber(score),
        attachments: attachments.map((row) => ({
          title: { th: row.titleTh.trim(), en: row.titleEn.trim() },
          documentType: row.documentType,
          documentUrl: row.documentUrl.trim(),
          fileKey: row.fileKey.trim() || undefined,
          fileSize: toOptionalNumber(row.fileSize),
          fileType: row.fileType.trim() || undefined,
          sortOrder: toOptionalNumber(row.sortOrder) ?? 0,
        })),
      });
      if (response.ok) {
        setResult({ kind: "saved", message: t.savedLabel });
        // Move to the canonical edit URL so subsequent saves target the
        // same record (and the year freezes as the natural key).
        router.replace(`/${lang}/admin/ita-years/${itaCode}/${parsedYear}`);
        router.refresh();
      } else {
        setResult({ kind: "error", message: response.error });
      }
    } catch {
      setResult({ kind: "error", message: t.saveErrorLabel });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-8 space-y-8">
      {/* Record identity */}
      <div className="grid gap-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.codeLabel}
            </span>
            <div className="flex h-8 items-center rounded-lg border border-border bg-muted/40 px-2.5 font-mono text-sm text-foreground">
              {itaCode}
            </div>
            <span className="mt-1 block truncate text-xs text-muted-foreground">
              {topicTitle.th}
              {topicTitle.en && topicTitle.en !== topicTitle.th
                ? ` · ${topicTitle.en}`
                : ""}
            </span>
          </div>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.yearLabel}
            </span>
            <Input
              value={year}
              onChange={(event) => setYear(event.target.value)}
              placeholder={t.yearPlaceholder}
              inputMode="numeric"
              disabled={!isNew}
              aria-describedby="ita-year-hint"
            />
            {isNew ? (
              <span
                id="ita-year-hint"
                className="mt-1 block text-xs text-muted-foreground"
              >
                {t.yearHint}
              </span>
            ) : (
              <span className="mt-1 block text-xs text-muted-foreground">
                {t.yearLabel}: {initialRecord?.year}
              </span>
            )}
          </label>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.thLabel}
            </span>
            <Input
              value={titleTh}
              onChange={(event) => setTitleTh(event.target.value)}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.enLabel}
            </span>
            <Input
              value={titleEn}
              onChange={(event) => setTitleEn(event.target.value)}
            />
          </label>
        </div>
      </div>

      {/* Primary document */}
      <div className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-foreground">
          <FileUp className="size-4 text-primary" aria-hidden />
          {t.titleLabel}
        </h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.documentTypeLabel}
            </span>
            <Select
              value={documentType}
              onValueChange={(value) => setDocumentType(value as DocType)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="upload">{t.documentTypeUpload}</SelectItem>
                <SelectItem value="external_url">
                  {t.documentTypeExternalUrl}
                </SelectItem>
              </SelectContent>
            </Select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.fileKeyLabel}
            </span>
            <Input
              value={fileKey}
              onChange={(event) => setFileKey(event.target.value)}
              className="font-mono"
            />
          </label>
        </div>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">
            {t.documentUrlLabel}
          </span>
          <Input
            value={documentUrl}
            onChange={(event) => setDocumentUrl(event.target.value)}
            placeholder={t.documentUrlPlaceholder}
            className="font-mono"
          />
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.internalUrlLabel}
            </span>
            <InternalUrlPicker
              id="ita-internal-url"
              value={internalUrl}
              onChange={setInternalUrl}
              options={internalUrlOptions}
              placeholder={t.internalUrlPlaceholder}
              groupLabels={{
                routes: t.urlGroupRoutes,
                pages: t.urlGroupPages,
                dynamic: t.urlGroupDynamic,
              }}
              emptyLabel={t.urlEmpty}
              openLabel={t.openLabel}
              warnUnknown
              unknownLabel={t.urlUnknown}
            />
            <span className="mt-1 block text-xs text-muted-foreground">
              {t.internalUrlHint}
            </span>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.externalUrlLabel}
            </span>
            <Input
              value={externalUrl}
              onChange={(event) => setExternalUrl(event.target.value)}
              placeholder={t.externalUrlPlaceholder}
              className="font-mono"
            />
            <span className="mt-1 block text-xs text-muted-foreground">
              {t.externalUrlHint}
            </span>
          </label>
        </div>
      </div>

      {/* Progress — group / status / score stored on ita_year */}
      <section className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">
            {t.progressLabel}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {t.progressHint}
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.groupLabel}
            </span>
            <Select
              value={group || undefined}
              onValueChange={(value) => setGroup(value as ItaGroup)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t.noGroup} />
              </SelectTrigger>
              <SelectContent>
                {GROUP_KEYS.map((key) => (
                  <SelectItem key={key} value={key}>
                    {t.groups[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.statusLabel}
            </span>
            <Select
              value={status || undefined}
              onValueChange={(value) => setStatus(value as ItaStatus)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t.noStatus} />
              </SelectTrigger>
              <SelectContent>
                {STATUS_KEYS.map((key) => (
                  <SelectItem key={key} value={key}>
                    {t.statuses[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.scoreLabel}
            </span>
            <Input
              value={score}
              onChange={(event) => setScore(event.target.value)}
              inputMode="numeric"
              placeholder={t.noScore}
            />
          </label>
        </div>
      </section>

      {/* Attachments (ita_documents) */}
      <section className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">
            {t.attachmentsLabel}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {t.attachmentsHint}
          </p>
        </div>

        {attachments.length === 0 && (
          <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
            {t.attachmentsHint}
          </p>
        )}

        {attachments.map((row, index) => (
          <fieldset
            key={row.key}
            className="space-y-3 rounded-xl border border-border bg-background p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-xs font-medium text-primary">
                #{index + 1}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => removeAttachment(row.key)}
                aria-label={t.removeAttachment}
              >
                <Trash2 aria-hidden />
                {t.removeAttachment}
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-muted-foreground">
                  {t.thLabel}
                </span>
                <Input
                  value={row.titleTh}
                  onChange={(event) =>
                    updateAttachment(row.key, { titleTh: event.target.value })
                  }
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-muted-foreground">
                  {t.enLabel}
                </span>
                <Input
                  value={row.titleEn}
                  onChange={(event) =>
                    updateAttachment(row.key, { titleEn: event.target.value })
                  }
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-muted-foreground">
                  {t.documentTypeLabel}
                </span>
                <Select
                  value={row.documentType}
                  onValueChange={(value) =>
                    updateAttachment(row.key, {
                      documentType: value as DocType,
                    })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="upload">{t.documentTypeUpload}</SelectItem>
                    <SelectItem value="external_url">
                      {t.documentTypeExternalUrl}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1 block text-xs font-medium text-muted-foreground">
                  {t.documentUrlLabel}
                </span>
                <Input
                  value={row.documentUrl}
                  onChange={(event) =>
                    updateAttachment(row.key, {
                      documentUrl: event.target.value,
                    })
                  }
                  placeholder={t.documentUrlPlaceholder}
                  className="font-mono"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-muted-foreground">
                  {t.fileKeyLabel}
                </span>
                <Input
                  value={row.fileKey}
                  onChange={(event) =>
                    updateAttachment(row.key, { fileKey: event.target.value })
                  }
                  className="font-mono"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-muted-foreground">
                  {t.fileSizeLabel}
                </span>
                <Input
                  value={row.fileSize}
                  onChange={(event) =>
                    updateAttachment(row.key, { fileSize: event.target.value })
                  }
                  inputMode="numeric"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-muted-foreground">
                  {t.fileTypeLabel}
                </span>
                <Input
                  value={row.fileType}
                  onChange={(event) =>
                    updateAttachment(row.key, { fileType: event.target.value })
                  }
                  placeholder="PDF"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-muted-foreground">
                  {t.sortOrderLabel}
                </span>
                <Input
                  value={row.sortOrder}
                  onChange={(event) =>
                    updateAttachment(row.key, {
                      sortOrder: event.target.value,
                    })
                  }
                  inputMode="numeric"
                />
              </label>
            </div>
          </fieldset>
        ))}

        <Button type="button" variant="outline" onClick={addAttachment}>
          <Plus aria-hidden />
          {t.addAttachment}
        </Button>
      </section>

      {/* Save */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div aria-live="polite" className="min-h-6 text-sm">
          {result?.kind === "saved" && (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-4" aria-hidden />
              {result.message}
            </span>
          )}
          {result?.kind === "error" && (
            <span className="inline-flex items-center gap-1.5 font-medium text-destructive">
              <XCircle className="size-4" aria-hidden />
              {result.message}
            </span>
          )}
        </div>
        <Button onClick={handleSave} disabled={saving}>
          <Save data-icon="inline-start" aria-hidden />
          {saving ? t.savingLabel : t.saveLabel}
        </Button>
      </div>
    </div>
  );
}
