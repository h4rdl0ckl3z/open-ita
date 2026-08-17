"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  ArrowLeft,
  Check,
  Download,
  FilePlus2,
  FileUp,
  History,
  Loader2,
  Send,
  X,
} from "lucide-react";

import {
  approveApprovalStep,
  createApprovalDocument,
  exportSarabanDocument,
  getApprovalDocumentDetail,
  listApprovalDocuments,
  rejectApprovalStep,
  sendApprovalToECms,
  submitApprovalDocument,
  type ApprovalDocumentDetail,
  type ApprovalTemplateOption,
} from "@/app/actions/approval";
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
import { Textarea } from "@/components/ui/textarea";
import type { LocalizedText } from "@/types/open-ita";
import type { DocumentCategory, SarabanMetadata } from "@/db/schema/approval";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";

type DocWithTemplate = Awaited<ReturnType<typeof listApprovalDocuments>>[number];

/** Status → badge variant + label key, shared across list & detail. */
const STATUS_VARIANT: Record<
  string,
  "default" | "secondary" | "outline" | "destructive"
> = {
  draft: "secondary",
  pending: "outline",
  approved: "default",
  rejected: "destructive",
  canceled: "secondary",
};

const STEP_VARIANT: Record<
  string,
  "default" | "secondary" | "outline" | "destructive"
> = {
  pending: "outline",
  approved: "default",
  rejected: "destructive",
  skipped: "secondary",
};

const SPEED_VARIANT: Record<
  string,
  "default" | "secondary" | "outline" | "destructive"
> = {
  normal: "secondary",
  urgent: "outline",
  very_urgent: "default",
  top_secret: "destructive",
};

/** The e-Saraban speed/secrecy class options (docs/e-sarabun.md §1). */
const SPEED_KEYS = ["normal", "urgent", "very_urgent", "top_secret"] as const;

/** Speed class priority for filtering / sorting (higher = more urgent). */
const SPEED_RANK: Record<string, number> = {
  normal: 0,
  urgent: 1,
  very_urgent: 2,
  top_secret: 3,
};

const SPEED_SORT: Array<"default" | "asc" | "desc"> = [
  "default",
  "asc",
  "desc",
];
const SECRET_KEYS = ["normal", "secret", "top_secret"] as const;
const CATEGORY_KEYS: DocumentCategory[] = [
  "internal_approval",
  "official_letter",
  "circular_letter",
];

export function ApprovalManager({
  dict,
  lang,
  initialDocuments,
  templates,
}: {
  dict: Dictionary;
  lang: Locale;
  initialDocuments: DocWithTemplate[];
  templates: ApprovalTemplateOption[];
  currentUserId: string;
}) {
  const t = dict.admin.approval;
  const router = useRouter();
  const [documents, setDocuments] = useState<DocWithTemplate[]>(initialDocuments);
  const [detail, setDetail] = useState<ApprovalDocumentDetail | null>(null);
  const [creating, setCreating] = useState(false);
  const [speedFilter, setSpeedFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [speedSort, setSpeedSort] = useState<"default" | "asc" | "desc">(
    "default",
  );
  const [exportedJson, setExportedJson] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const L = (v: LocalizedText | undefined | null) =>
    v ? (lang === "en" ? v.en || v.th : v.th) : "—";

  /** Speed/status-filtered + sorted view of the document list (client-side). */
  const visibleDocuments = useMemo(() => {
    let rows = documents;
    if (speedFilter) {
      rows = rows.filter(
        (doc) => doc.sarabanMetadata?.speedClass === speedFilter,
      );
    }
    if (statusFilter) {
      rows = rows.filter((doc) => doc.status === statusFilter);
    }
    if (speedSort !== "default") {
      const dir = speedSort === "asc" ? 1 : -1;
      rows = [...rows].sort((a, b) => {
        const ra = SPEED_RANK[a.sarabanMetadata?.speedClass ?? "normal"] ?? 0;
        const rb = SPEED_RANK[b.sarabanMetadata?.speedClass ?? "normal"] ?? 0;
        return (ra - rb) * dir;
      });
    }
    return rows;
  }, [documents, speedFilter, statusFilter, speedSort]);

  function openDetail(id: number) {
    setError(null);
    setReceipt(null);
    startTransition(async () => {
      const result = await getApprovalDocumentDetail(id);
      if (result) setDetail(result);
      else setError(t.loadError);
    });
  }

  function backToList() {
    setDetail(null);
    setCreating(false);
    setExportedJson(null);
    setReceipt(null);
    router.refresh();
  }

  function refreshDetail() {
    if (detail) openDetail(detail.document.id);
  }

  async function handleCreated(documentNumber: string) {
    setCreating(false);
    const fresh = await listApprovalDocuments();
    setDocuments(fresh);
    const created = fresh.find((d) => d.documentNumber === documentNumber);
    if (created) openDetail(created.id);
    router.refresh();
  }

  async function handleExport(docId: number) {
    setError(null);
    setReceipt(null);
    const result = await exportSarabanDocument(docId);
    if (result.ok) setExportedJson(JSON.stringify(result.payload, null, 2));
    else setError(result.error);
  }

  async function handleSubmit(docId: number) {
    setError(null);
    const result = await submitApprovalDocument(docId);
    if (result.ok) refreshDetail();
    else setError(result.error);
  }

  async function handleSend(docId: number) {
    setError(null);
    setReceipt(null);
    const result = await sendApprovalToECms(docId);
    if (result.ok && result.receipt) {
      setReceipt(
        t.sendOk
          .replace("{adapter}", result.receipt.adapter)
          .replace("{messageId}", result.receipt.messageId),
      );
    } else {
      setError(result.error ?? t.sendFail);
    }
  }

  async function downloadExport() {
    if (!exportedJson) return;
    const blob = new Blob([exportedJson], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `saraban-${detail?.document.documentNumber ?? "export"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
        >
          {error}
        </p>
      )}

      {creating && (
        <CreateDocumentForm
          t={t}
          lang={lang}
          templates={templates}
          onCancel={() => setCreating(false)}
          onCreated={handleCreated}
        />
      )}

      {detail && (
        <DetailView
          t={t}
          lang={lang}
          detail={detail}
          exportedJson={exportedJson}
          receipt={receipt}
          pending={pending}
          onBack={backToList}
          onRefresh={refreshDetail}
          onSubmit={() => handleSubmit(detail.document.id)}
          onExport={() => handleExport(detail.document.id)}
          onSend={() => handleSend(detail.document.id)}
          onDownload={downloadExport}
          onCloseExport={() => setExportedJson(null)}
        />
      )}

      {!creating && !detail && (
        <>          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">{t.listHint}</p>
            <div className="flex shrink-0 items-center gap-2">
              <Button type="button" variant="outline" asChild>
                <Link href={`/${lang}/admin/approval/history`}>
                  <History className="mr-1.5 size-4" aria-hidden />
                  {t.historyAction}
                </Link>
              </Button>
              <Button type="button" onClick={() => setCreating(true)}>
                <FilePlus2 className="mr-1.5 size-4" aria-hidden />
                {t.createAction}
              </Button>
            </div>
          </div>

          {/* Speed/status filters + speed sort (client-side, over the current list) */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <label htmlFor="status-filter" className="text-xs font-medium text-muted-foreground">
                {t.statusFilterLabel}
              </label>
              <Select
                value={statusFilter}
                onValueChange={(v) => setStatusFilter(v ?? "")}
              >
                <SelectTrigger id="status-filter" className="h-9 w-40">
                  <SelectValue placeholder={t.statusAll} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">{t.statusAll}</SelectItem>
                  {(
                    ["draft", "pending", "approved", "rejected", "canceled"] as const
                  ).map((key) => (
                    <SelectItem key={key} value={key}>
                      {t.status[key]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-1.5">
              <label htmlFor="speed-filter" className="text-xs font-medium text-muted-foreground">
                {t.speedFilterLabel}
              </label>
              <Select value={speedFilter} onValueChange={(v) => setSpeedFilter(v ?? "")}>
                <SelectTrigger id="speed-filter" className="h-9 w-40">
                  <SelectValue placeholder={t.speedAll} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">{t.speedAll}</SelectItem>
                  {SPEED_KEYS.map((key) => (
                    <SelectItem key={key} value={key}>
                      {t.speed[key]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-1.5">
              <label htmlFor="speed-sort" className="text-xs font-medium text-muted-foreground">
                {t.speedSortLabel}
              </label>
              <Select
                value={speedSort}
                onValueChange={(v) => setSpeedSort((v ?? "default") as typeof speedSort)}
              >
                <SelectTrigger id="speed-sort" className="h-9 w-52">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SPEED_SORT.map((key) => (
                    <SelectItem key={key} value={key}>
                      {key === "default"
                        ? t.sortDefault
                        : key === "asc"
                          ? t.sortSpeedAsc
                          : t.sortSpeedDesc}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {visibleDocuments.length === 0 ? (
            <p className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
              {documents.length === 0 ? t.listEmpty : t.noResults}
            </p>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      <th className="px-4 py-3">{t.numberLabel}</th>
                      <th className="px-4 py-3">{t.titleLabel}</th>
                      <th className="px-4 py-3">{t.categoryLabel}</th>
                      <th className="px-4 py-3">{t.speedLabel}</th>
                      <th className="px-4 py-3">{t.statusLabel}</th>
                      <th className="px-4 py-3">{t.templateLabel}</th>
                      <th className="px-4 py-3">{t.updatedLabel}</th>
                      <th className="px-4 py-3 text-right">{t.actionsLabel}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleDocuments.map((doc) => (
                      <tr
                        key={doc.id}
                        className="cursor-pointer border-b border-border last:border-0 hover:bg-muted/20"
                        onClick={() => openDetail(doc.id)}
                      >
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-foreground">
                          {doc.documentNumber}
                        </td>
                        <td className="max-w-[260px] px-4 py-3">
                          <p className="truncate font-medium text-foreground">
                            {L(doc.title)}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline">
                            {t.category[doc.documentCategory]}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <SpeedBadge t={t} meta={doc.sarabanMetadata} />
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={STATUS_VARIANT[doc.status] ?? "secondary"}>
                            {t.status[doc.status]}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {doc.templateCode ?? "—"}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {new Date(doc.updatedAt).toLocaleDateString(
                            lang === "en" ? "en-US" : "th-TH",
                            { year: "numeric", month: "short", day: "numeric" },
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              openDetail(doc.id);
                            }}
                          >
                            {t.openAction}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function SpeedBadge({
  t,
  meta,
}: {
  t: Dictionary["admin"]["approval"];
  meta: SarabanMetadata | null;
}) {
  const speed = meta?.speedClass;
  if (!speed || speed === "normal") {
    return <span className="text-xs text-muted-foreground">—</span>;
  }
  return (
    <Badge variant={SPEED_VARIANT[speed] ?? "secondary"}>{t.speed[speed]}</Badge>
  );
}

/* ------------------------------------------------------------------ */
/* Create form                                                         */
/* ------------------------------------------------------------------ */

type CreateFormState = {
  documentNumber: string;
  titleTh: string;
  titleEn: string;
  descriptionTh: string;
  descriptionEn: string;
  templateId: string;
  category: DocumentCategory;
  speedClass: string;
  secretClass: string;
  senderAgencyCode: string;
  receiverAgencyCode: string;
  ecmsMessageId: string;
  attachments: Array<{ fileName: string; fileUrl: string; fileSize: string }>;
};

function CreateDocumentForm({
  t,
  lang,
  templates,
  onCancel,
  onCreated,
}: {
  t: Dictionary["admin"]["approval"];
  lang: Locale;
  templates: ApprovalTemplateOption[];
  onCancel: () => void;
  onCreated: (documentNumber: string) => void;
}) {
  const [form, setForm] = useState<CreateFormState>({
    documentNumber: "",
    titleTh: "",
    titleEn: "",
    descriptionTh: "",
    descriptionEn: "",
    templateId: templates[0] ? String(templates[0].id) : "",
    category: "internal_approval",
    speedClass: "normal",
    secretClass: "normal",
    senderAgencyCode: "",
    receiverAgencyCode: "",
    ecmsMessageId: "",
    attachments: [],
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof CreateFormState>(key: K, value: CreateFormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function setAttachment(index: number, patch: Partial<CreateFormState["attachments"][number]>) {
    setForm((f) => ({
      ...f,
      attachments: f.attachments.map((a, i) => (i === index ? { ...a, ...patch } : a)),
    }));
  }

  async function handleSubmit() {
    if (!form.documentNumber.trim() || !form.titleTh.trim()) {
      setError(t.formRequired);
      return;
    }
    setBusy(true);
    setError(null);
    const sarabanMetadata: SarabanMetadata = {
      speedClass: (form.speedClass as SarabanMetadata["speedClass"]) || undefined,
      secretClass: (form.secretClass as SarabanMetadata["secretClass"]) || undefined,
      senderAgencyCode: form.senderAgencyCode.trim() || undefined,
      receiverAgencyCode: form.receiverAgencyCode.trim() || undefined,
      ecmsMessageId: form.ecmsMessageId.trim() || undefined,
    };
    const result = await createApprovalDocument({
      documentNumber: form.documentNumber.trim(),
      title: { th: form.titleTh.trim(), en: form.titleEn.trim() || form.titleTh.trim() },
      description:
        form.descriptionTh.trim() || form.descriptionEn.trim()
          ? {
              th: form.descriptionTh.trim(),
              en: form.descriptionEn.trim() || form.descriptionTh.trim(),
            }
          : undefined,
      templateCode: templates.find((x) => String(x.id) === form.templateId)?.code ?? "",
      documentCategory: form.category,
      sarabanMetadata,
      attachments: form.attachments
        .filter((a) => a.fileName.trim() && a.fileUrl.trim())
        .map((a) => ({
          fileName: a.fileName.trim(),
          fileUrl: a.fileUrl.trim(),
          fileSize: Number(a.fileSize) || 0,
        })),
    });
    setBusy(false);
    if (result.ok) {
      onCreated(form.documentNumber.trim());
    } else {
      setError(result.error);
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-foreground">
          <FilePlus2 className="size-4 text-primary" aria-hidden />
          {t.formTitle}
        </h2>
        <Button type="button" variant="ghost" size="icon" onClick={onCancel} aria-label={t.cancelAction}>
          <X className="size-4" aria-hidden />
        </Button>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-sm font-medium text-destructive">
          {error}
        </p>
      )}

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Field label={t.numberLabel}>
          <Input
            value={form.documentNumber}
            onChange={(e) => set("documentNumber", e.target.value)}
            placeholder={t.numberPlaceholder}
          />
        </Field>
        <Field label={t.templateLabel}>
          <Select value={form.templateId} onValueChange={(v) => set("templateId", v ?? "")}>
            <SelectTrigger>
              <SelectValue placeholder={t.templateLabel} />
            </SelectTrigger>
            <SelectContent>
              {templates.map((tmpl) => (
                <SelectItem key={tmpl.id} value={String(tmpl.id)}>
                  {tmpl.code} — {lang === "en" ? tmpl.name.en : tmpl.name.th} ({tmpl.stepCount} {t.stepLabel})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label={t.titleLabel}>
          <Input
            value={form.titleTh}
            onChange={(e) => set("titleTh", e.target.value)}
            placeholder="ชื่อเรื่อง (ไทย)"
          />
        </Field>
        <Field label={t.titleLabelEn}>
          <Input
            value={form.titleEn}
            onChange={(e) => set("titleEn", e.target.value)}
            placeholder="Title (English)"
          />
        </Field>

        <Field label={t.categoryLabel}>
          <Select
            value={form.category}
            onValueChange={(v) => set("category", v as DocumentCategory)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORY_KEYS.map((key) => (
                <SelectItem key={key} value={key}>
                  {t.category[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label={t.speedLabel}>
            <Select value={form.speedClass} onValueChange={(v) => set("speedClass", v ?? "normal")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SPEED_KEYS.map((key) => (
                  <SelectItem key={key} value={key}>
                    {t.speed[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label={t.secretLabel}>
            <Select value={form.secretClass} onValueChange={(v) => set("secretClass", v ?? "normal")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SECRET_KEYS.map((key) => (
                  <SelectItem key={key} value={key}>
                    {t.secret[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <Field label={t.senderAgencyLabel}>
          <Input
            value={form.senderAgencyCode}
            onChange={(e) => set("senderAgencyCode", e.target.value)}
            placeholder={t.agencyPlaceholder}
          />
        </Field>
        <Field label={t.receiverAgencyLabel}>
          <Input
            value={form.receiverAgencyCode}
            onChange={(e) => set("receiverAgencyCode", e.target.value)}
            placeholder={t.agencyPlaceholder}
          />
        </Field>

        <Field label={t.ecmsMessageLabel}>
          <Input
            value={form.ecmsMessageId}
            onChange={(e) => set("ecmsMessageId", e.target.value)}
            placeholder={t.ecmsMessagePlaceholder}
          />
        </Field>

        <div className="sm:col-span-2">
          <p className="mb-2 text-sm font-medium text-foreground">{t.attachmentsLabel}</p>
          <div className="space-y-2">
            {form.attachments.map((a, i) => (
              <div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_80px_auto]">
                <Input
                  value={a.fileName}
                  onChange={(e) => setAttachment(i, { fileName: e.target.value })}
                  placeholder={t.fileNamePlaceholder}
                />
                <Input
                  value={a.fileUrl}
                  onChange={(e) => setAttachment(i, { fileUrl: e.target.value })}
                  placeholder={t.fileUrlPlaceholder}
                />
                <Input
                  value={a.fileSize}
                  onChange={(e) => setAttachment(i, { fileSize: e.target.value })}
                  placeholder={t.fileSizePlaceholder}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t.removeAttachment}
                  onClick={() => set("attachments", form.attachments.filter((_, idx) => idx !== i))}
                >
                  <X className="size-4" aria-hidden />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                set("attachments", [
                  ...form.attachments,
                  { fileName: "", fileUrl: "", fileSize: "" },
                ])
              }
            >
              <FileUp className="mr-1.5 size-4" aria-hidden />
              {t.addAttachment}
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={busy}>
          {t.cancelAction}
        </Button>
        <Button type="button" onClick={handleSubmit} disabled={busy}>
          {busy && <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden />}
          {t.saveAction}
        </Button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 block text-sm font-medium text-foreground">{label}</Label>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Detail view                                                         */
/* ------------------------------------------------------------------ */

function DetailView({
  t,
  lang,
  detail,
  exportedJson,
  receipt,
  pending,
  onBack,
  onRefresh,
  onSubmit,
  onExport,
  onSend,
  onDownload,
  onCloseExport,
}: {
  t: Dictionary["admin"]["approval"];
  lang: Locale;
  detail: ApprovalDocumentDetail;
  exportedJson: string | null;
  receipt: string | null;
  pending: boolean;
  onBack: () => void;
  onRefresh: () => void;
  onSubmit: () => void;
  onExport: () => void;
  onSend: () => void;
  onDownload: () => void;
  onCloseExport: () => void;
}) {
  const { document: doc, steps, auditLogs } = detail;
  const L = (v: LocalizedText | undefined | null) =>
    v ? (lang === "en" ? v.en || v.th : v.th) : "—";
  const meta = doc.sarabanMetadata ?? {};

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="mr-1.5 size-4" aria-hidden />
          {t.backAction}
        </Button>
        <span className="text-xs text-muted-foreground">·</span>
        <Button type="button" variant="ghost" size="sm" onClick={onRefresh} disabled={pending}>
          {pending && <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden />}
          {t.refreshAction}
        </Button>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-xs font-semibold tracking-wide text-muted-foreground">
              {doc.documentNumber}
            </p>
            <h2 className="mt-1 font-heading text-xl font-bold text-foreground">{L(doc.title)}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <Badge variant={STATUS_VARIANT[doc.status] ?? "secondary"}>{t.status[doc.status]}</Badge>
              <Badge variant="outline">{t.category[doc.documentCategory]}</Badge>
              <SpeedBadge t={t} meta={doc.sarabanMetadata} />
              {meta.secretClass && meta.secretClass !== "normal" && (
                <Badge variant="outline">{t.secret[meta.secretClass]}</Badge>
              )}
              <span className="text-xs text-muted-foreground">
                {t.templateLabel}: {detail.templateCode ?? "—"}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {doc.status === "draft" && (
              <Button type="button" size="sm" onClick={onSubmit}>
                <Send className="mr-1.5 size-4" aria-hidden />
                {t.submitAction}
              </Button>
            )}
            <Button type="button" variant="outline" size="sm" onClick={onExport}>
              <Download className="mr-1.5 size-4" aria-hidden />
              {t.exportAction}
            </Button>
            <Button type="button" size="sm" onClick={onSend}>
              <Send className="mr-1.5 size-4" aria-hidden />
              {t.sendAction}
            </Button>
          </div>
        </div>

        {doc.description && (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {L(doc.description)}
          </p>
        )}

        {receipt && (
          <p className="mt-4 rounded-lg border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary">
            <Check className="mr-1.5 inline size-4" aria-hidden />
            {receipt}
          </p>
        )}

        {exportedJson && (
          <div className="mt-4 overflow-hidden rounded-xl border border-border">
            <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {t.exportTitle} (e-CMS 2.0 JSON)
              </p>
              <div className="flex items-center gap-1.5">
                <Button type="button" variant="outline" size="sm" onClick={onDownload}>
                  <Download className="mr-1.5 size-3.5" aria-hidden />
                  {t.downloadJson}
                </Button>
                <Button type="button" variant="ghost" size="icon" onClick={onCloseExport} aria-label={t.cancelAction}>
                  <X className="size-4" aria-hidden />
                </Button>
              </div>
            </div>
            <pre className="max-h-80 overflow-auto bg-muted/20 p-4 text-xs leading-relaxed text-foreground">
              {exportedJson}
            </pre>
          </div>
        )}
      </div>

      {/* Steps */}
      <div className="mt-6">
        <h3 className="mb-3 font-heading text-base font-bold text-foreground">{t.stepsTitle}</h3>
        <ol className="space-y-3">
          {steps.map((step) => {
            const isCurrent = step.stepOrder === doc.currentStepOrder;
            return (
              <li
                key={step.id}
                className={`rounded-2xl border bg-card p-4 shadow-sm ${
                  isCurrent && step.status === "pending" ? "border-primary/50 ring-1 ring-primary/20" : "border-border"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
                      {step.stepOrder}
                    </span>
                    <div>
                      <p className="font-medium text-foreground">{L(step.stepName)}</p>
                      <p className="text-xs text-muted-foreground">{t.stepApprover}: {step.approverUserId}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isCurrent && <Badge variant="outline">{t.currentStep}</Badge>}
                    <Badge variant={STEP_VARIANT[step.status] ?? "secondary"}>{t.stepStatus[step.status]}</Badge>
                  </div>
                </div>

                {(step.remarks || step.signatureUrl || step.digitalSignatureHash) && (
                  <div className="mt-3 space-y-1 rounded-xl bg-muted/30 p-3 text-xs text-muted-foreground">
                    {step.remarks && <p>{t.remarksLabel}: {step.remarks}</p>}
                    {step.signatureUrl && (
                      <p>
                        {t.signatureLabel}:{" "}
                        <a href={step.signatureUrl} target="_blank" rel="noreferrer" className="text-primary underline">
                          {step.signatureUrl}
                        </a>
                      </p>
                    )}
                    {step.digitalSignatureHash && (
                      <p className="break-all font-mono">
                        {t.hashLabel}: {step.digitalSignatureHash}
                      </p>
                    )}
                  </div>
                )}

                {isCurrent && step.status === "pending" && (
                  <StepActions t={t} docId={doc.id} stepOrder={step.stepOrder} onDone={onRefresh} />
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Timeline */}
      <div className="mt-6">
        <h3 className="mb-3 font-heading text-base font-bold text-foreground">{t.timelineTitle}</h3>
        {auditLogs.length === 0 ? (
          <p className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
            {t.timelineEmpty}
          </p>
        ) : (
          <ol className="relative space-y-4 border-l border-border pl-5">
            {auditLogs.map((log) => (
              <li key={log.id} className="relative">
                <span className="absolute top-1.5 -left-[26px] size-3 rounded-full border-2 border-background bg-primary" />
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{log.action}</Badge>
                  <span className="text-xs text-muted-foreground">
                    {new Date(log.createdAt).toLocaleString(lang === "en" ? "en-US" : "th-TH")}
                  </span>
                </div>
                {log.comment && <p className="mt-1 text-sm text-foreground">{log.comment}</p>}
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

function StepActions({
  t,
  docId,
  stepOrder,
  onDone,
}: {
  t: Dictionary["admin"]["approval"];
  docId: number;
  stepOrder: number;
  onDone: () => void;
}) {
  const [mode, setMode] = useState<"idle" | "approve" | "reject">("idle");
  const [remarks, setRemarks] = useState("");
  const [signatureUrl, setSignatureUrl] = useState("");
  const [hash, setHash] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleApprove() {
    setBusy(true);
    setError(null);
    const result = await approveApprovalStep(docId, stepOrder, {
      remarks: remarks.trim() || undefined,
      signatureUrl: signatureUrl.trim() || undefined,
      digitalSignatureHash: hash.trim() || undefined,
    });
    setBusy(false);
    if (result.ok) onDone();
    else setError(result.error);
  }

  async function handleReject() {
    if (!reason.trim()) {
      setError(t.rejectReasonRequired);
      return;
    }
    setBusy(true);
    setError(null);
    const result = await rejectApprovalStep(docId, stepOrder, reason.trim());
    setBusy(false);
    if (result.ok) onDone();
    else setError(result.error);
  }

  if (mode === "idle") {
    return (
      <div className="mt-3 flex gap-2">
        <Button type="button" size="sm" onClick={() => setMode("approve")}>
          <Check className="mr-1.5 size-4" aria-hidden />
          {t.approveAction}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => setMode("reject")}>
          <X className="mr-1.5 size-4" aria-hidden />
          {t.rejectAction}
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-3 space-y-3 rounded-xl border border-border bg-muted/20 p-4">
      {error && (
        <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
          {error}
        </p>
      )}
      {mode === "approve" ? (
        <>
          <Textarea
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder={t.remarksPlaceholder}
            rows={2}
          />
          <Input
            value={signatureUrl}
            onChange={(e) => setSignatureUrl(e.target.value)}
            placeholder={t.signaturePlaceholder}
          />
          <Input
            value={hash}
            onChange={(e) => setHash(e.target.value)}
            placeholder={t.hashPlaceholder}
          />
          <div className="flex gap-2">
            <Button type="button" size="sm" onClick={handleApprove} disabled={busy}>
              {busy && <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden />}
              {t.confirmApprove}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setMode("idle")} disabled={busy}>
              {t.cancelAction}
            </Button>
          </div>
        </>
      ) : (
        <>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={t.rejectPlaceholder}
            rows={2}
          />
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="destructive" onClick={handleReject} disabled={busy}>
              {busy && <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden />}
              {t.confirmReject}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setMode("idle")} disabled={busy}>
              {t.cancelAction}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
