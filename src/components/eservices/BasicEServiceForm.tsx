"use client";

/**
 * OpenITA — Dynamic application form for a basic e-service (แนวทางที่ 1).
 *
 * Renders the fields declared in the service's `formSchema` (text / textarea
 * / select / tel / email / date) plus:
 * - File upload (drag-and-drop + click, max 5 MB per file, 5 files max)
 * - Anti-bot: honeypot hidden field, time-gate (reject < 3s), math CAPTCHA
 * - Applicant contact block
 *
 * Submits via `submitBasicEService` (server action — issues a tracking code).
 */
import { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  CheckCircle2,
  FileUp,
  Loader2,
  Send,
  X,
  XCircle,
} from "lucide-react";

import { submitBasicEService } from "@/app/actions/e-service-basic-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import type { BasicEServiceRow } from "@/db/schema/e-service-basic";
import { getLocalizedText } from "@/lib/i18n-utils";
import { siteUrl } from "@/lib/nav-url";

// ---------------------------------------------------------------------------
// Anti-bot: math CAPTCHA helpers
// ---------------------------------------------------------------------------

/** Generate a simple math challenge: two operands + operator, base64url-encoded. */
function generateCaptchaSeed(): string {
  const ops = ["+", "-", "*"];
  const op = ops[Math.floor(Math.random() * ops.length)];
  const a = Math.floor(Math.random() * 10) + 1;
  const b = Math.floor(Math.random() * 10) + 1;
  const payload = `${a}:${op}:${b}`;
  if (typeof btoa !== "undefined") {
    return btoa(payload).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  return Buffer.from(payload).toString("base64url");
}

/** Decode the seed and return the display string, e.g. "3 × 7". */
function decodeCaptchaDisplay(seed: string): string {
  try {
    const decoded =
      typeof atob !== "undefined"
        ? atob(seed.replace(/-/g, "+").replace(/_/g, "/"))
        : Buffer.from(seed, "base64url").toString();
    const [a, op, b] = decoded.split(":");
    const opSymbol = op === "*" ? "×" : op;
    return `${a} ${opSymbol} ${b}`;
  } catch {
    return "? + ?";
  }
}

// ---------------------------------------------------------------------------
// File upload constants
// ---------------------------------------------------------------------------

const MAX_FILES = 5;
const ACCEPT = ".pdf,.jpg,.jpeg,.png,.webp,.docx";

interface UploadedFile {
  fileName: string;
  fileUrl: string;
  fileSize: number;
  fileKey: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function BasicEServiceForm({
  service,
  dict,
  lang,
}: {
  service: BasicEServiceRow;
  dict: Dictionary;
  lang: Locale;
}) {
  const t = dict.eservices;

  // ── Form fields ──────────────────────────────────────────────────────
  const [values, setValues] = useState<Record<string, string>>({});
  const [applicantName, setApplicantName] = useState("");
  const [applicantPhone, setApplicantPhone] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");

  // ── Anti-bot state ───────────────────────────────────────────────────
  // renderedAt and captchaSeed are initialized via useState above

  // Initialize anti-bot values once on mount (impure functions must not run during render)
  const [captchaSeed] = useState(() => generateCaptchaSeed());
  const [renderedAt] = useState(() => Date.now());
  const captchaDisplay = useMemo(() => decodeCaptchaDisplay(captchaSeed), [captchaSeed]);
  const [honeypot, setHoneypot] = useState("");
  const [captchaAnswer, setCaptchaAnswer] = useState("");

  // ── File upload state ────────────────────────────────────────────────
  const [uploads, setUploads] = useState<UploadedFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Submission state ─────────────────────────────────────────────────
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trackingCode, setTrackingCode] = useState<string | null>(null);

  function setField(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  // ── File upload handler ──────────────────────────────────────────────
  const handleFileUpload = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;
      if (uploads.length + files.length > MAX_FILES) {
        setUploadError(t.formUploadMaxFiles || `สูงสุด ${MAX_FILES} ไฟล์`);
        return;
      }

      setUploading(true);
      setUploadError(null);

      try {
        const formData = new FormData();
        for (const file of Array.from(files)) {
          formData.append("file", file);
        }

        const res = await fetch("/api/eservice-uploads", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();

        if (!data.ok) {
          setUploadError(data.error || "Upload failed");
          return;
        }

        const successful = (data.files ?? []).filter(
          (f: { fileUrl: string; error?: string }) => f.fileUrl && !f.error,
        );
        setUploads((prev) => [...prev, ...successful]);

        const errors = (data.files ?? [])
          .filter((f: { error?: string }) => f.error)
          .map((f: { fileName: string; error: string }) => `${f.fileName}: ${f.error}`);
        if (errors.length > 0) {
          setUploadError(errors.join(", "));
        }
      } catch {
        setUploadError("Upload failed — please try again");
      } finally {
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    },
    [uploads.length, t],
  );

  function removeUpload(index: number) {
    setUploads((prev) => prev.filter((_, i) => i !== index));
  }

  // ── Submit ───────────────────────────────────────────────────────────
  async function handleSubmit() {
    // Validate required fields.
    const missing = service.formSchema.find(
      (field) => field.required && !values[field.name]?.trim(),
    );
    if (missing) {
      setError(
        `กรุณากรอก: ${getLocalizedText(missing.label, lang)} (${missing.name})`,
      );
      return;
    }
    if (!applicantName.trim() || !applicantPhone.trim()) {
      setError(t.formRequired);
      return;
    }
    const email = applicantEmail.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setError(t.formEmailInvalid);
      return;
    }

    // Validate CAPTCHA answer.
    if (captchaAnswer.trim() === "") {
      setError(t.formCaptchaRequired || "กรุณาตอบคำถามตรวจสอบ");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const response = await submitBasicEService({
        serviceCode: service.serviceCode,
        formData: {
          ...values,
          _attachments: uploads.map((u) => ({
            fileName: u.fileName,
            fileUrl: u.fileUrl,
            fileSize: u.fileSize,
            fileKey: u.fileKey,
          })),
        },
        applicantName: applicantName.trim(),
        applicantPhone: applicantPhone.trim(),
        applicantEmail: email || undefined,
        // Anti-bot fields
        honeypot,
        renderedAt,
        captchaAnswer: parseInt(captchaAnswer, 10),
        captchaSeed,
      });
      if (response.ok) {
        setTrackingCode(response.trackingCode);
      } else {
        setError(response.error);
      }
    } catch {
      setError(t.formError);
    } finally {
      setSaving(false);
    }
  }

  // ── Success screen ───────────────────────────────────────────────────
  if (trackingCode) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-8 text-center">
        <CheckCircle2 className="mx-auto size-10 text-emerald-600 dark:text-emerald-400" aria-hidden />
        <h2 className="mt-4 font-heading text-xl font-bold text-foreground">
          {t.formSuccessTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {t.formSuccessBody}
        </p>
        <p className="mx-auto mt-5 w-fit rounded-xl border border-border bg-card px-6 py-3 font-mono text-lg font-bold tracking-wider text-primary">
          {trackingCode}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="rounded-full">
            <Link href={siteUrl("/eservices/track", lang)}>
              <BadgeCheck data-icon="inline-start" aria-hidden />
              {t.formSuccessTrack}
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  // ── Form ─────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Dynamic form fields */}
      <div className="grid gap-5 sm:grid-cols-2">
        {service.formSchema.map((field) => (
          <label
            key={field.name}
            className={field.type === "textarea" ? "sm:col-span-2" : "block"}
          >
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {getLocalizedText(field.label, lang)}
              {field.required ? " *" : ""}
            </span>
            {field.type === "textarea" ? (
              <Textarea
                rows={3}
                value={values[field.name] ?? ""}
                onChange={(event) => setField(field.name, event.target.value)}
              />
            ) : field.type === "select" ? (
              <Select
                value={values[field.name] ?? ""}
                onValueChange={(value) => setField(field.name, value ?? "")}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="—" />
                </SelectTrigger>
                <SelectContent>
                  {(field.options ?? []).map((option, index) => (
                    <SelectItem
                      key={index}
                      value={getLocalizedText(option, lang)}
                    >
                      {getLocalizedText(option, lang)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                type={field.type}
                value={values[field.name] ?? ""}
                onChange={(event) => setField(field.name, event.target.value)}
              />
            )}
          </label>
        ))}
      </div>

      {/* File upload */}
      <fieldset className="space-y-4 rounded-2xl border border-border bg-background p-5">
        <legend className="px-1 font-heading text-sm font-bold text-foreground">
          {t.formAttachments || "เอกสารแนบ"}
        </legend>
        <div
          onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
          onDrop={(e) => { e.preventDefault(); e.stopPropagation(); handleFileUpload(e.dataTransfer.files); }}
          onClick={() => fileInputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/30 px-6 py-8 text-center transition-colors hover:border-primary/50 hover:bg-muted/50"
        >
          <FileUp className="size-8 text-muted-foreground/50" aria-hidden />
          <p className="text-sm font-medium text-muted-foreground">
            {t.formUploadHint || "ลากไฟล์มาวาง หรือคลิกเพื่อเลือก"}
          </p>
          <p className="text-xs text-muted-foreground/70">
            PDF, JPG, PNG, WebP, DOCX — {t.formUploadMaxSize || "สูงสุด 5 MB ต่อไฟล์"}
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPT}
            multiple
            className="hidden"
            onChange={(e) => handleFileUpload(e.target.files)}
          />
        </div>

        {uploading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden />
            {t.formUploading || "กำลังอัปโหลด..."}
          </div>
        )}

        {uploads.length > 0 && (
          <ul className="space-y-2">
            {uploads.map((file, i) => (
              <li key={file.fileKey} className="flex items-center justify-between rounded-lg border bg-card px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{file.fileName}</p>
                  <p className="text-xs text-muted-foreground">{(file.fileSize / 1024).toFixed(0)} KB</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeUpload(i)}
                  className="ml-2 shrink-0 rounded-full p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}

        {uploadError && (
          <p className="text-xs text-destructive">{uploadError}</p>
        )}
      </fieldset>

      {/* Applicant info */}
      <fieldset className="space-y-5 rounded-2xl border border-border bg-background p-5">
        <legend className="px-1 font-heading text-sm font-bold text-foreground">
          {t.formApplicant}
        </legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.formApplicantName} *
            </span>
            <Input
              value={applicantName}
              onChange={(event) => setApplicantName(event.target.value)}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.formApplicantPhone} *
            </span>
            <Input
              type="tel"
              value={applicantPhone}
              onChange={(event) => setApplicantPhone(event.target.value)}
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground">
              {t.formApplicantEmail}
            </span>
            <Input
              type="email"
              value={applicantEmail}
              onChange={(event) => setApplicantEmail(event.target.value)}
            />
          </label>
        </div>
      </fieldset>

      {/* Math CAPTCHA */}
      <div className="flex items-end gap-3">
        <label className="block flex-1">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">
            {t.formCaptchaLabel || "ตรวจสอบ"} {captchaDisplay} = ?
          </span>
          <Input
            type="number"
            value={captchaAnswer}
            onChange={(event) => setCaptchaAnswer(event.target.value)}
            placeholder="?"
            className="max-w-[120px]"
          />
        </label>
      </div>

      {/* Honeypot — hidden from humans, visible to bots */}
      <div className="absolute -left-[9999px] opacity-0" aria-hidden>
        <label>
          {t.formHoneypotLabel || "อย่ากรอกช่องนี้"}
          <input
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />
        </label>
      </div>

      {/* Submit */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">{t.requiredHint}</p>
        {error && (
          <span
            role="alert"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-destructive"
          >
            <XCircle className="size-4" aria-hidden />
            {error}
          </span>
        )}
        <Button
          onClick={handleSubmit}
          disabled={saving}
          size="lg"
          className="rounded-full"
        >
          {saving ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : (
            <Send data-icon="inline-start" aria-hidden />
          )}
          {saving ? t.formSubmitting : t.formSubmit}
        </Button>
      </div>
    </div>
  );
}
