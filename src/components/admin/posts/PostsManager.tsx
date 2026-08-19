"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  FilePlus2,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import {
  createPost,
  deletePost,
  listPosts,
  updatePost,
  type PostInput,
  type PostRow,
} from "@/app/actions/post-actions";
import { InternalUrlPicker } from "@/components/admin/InternalUrlPicker";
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
import type { InternalUrlOption } from "@/lib/data-service";
import type { LocalizedText } from "@/types/open-ita";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import Image from "next/image";

function L(v: LocalizedText, lang: Locale) {
  return lang === "en" ? v.en || v.th : v.th;
}

function toForm(post: PostRow): FormState {
  const media = post.media;
  const localized = media?.localized;
  return {
    id: post.id,
    itaId: post.itaId ?? "",
    titleTh: post.title.th,
    titleEn: post.title.en,
    excerptTh: post.excerpt.th,
    excerptEn: post.excerpt.en,
    bodyTh: post.body.th,
    bodyEn: post.body.en,
    categoryTh: post.category.th,
    categoryEn: post.category.en,
    publishDate: post.publishDate,
    fileUrl: post.fileUrl ?? "",
    fileSize: post.fileSize ?? "",
    coverImageTh: localized?.th?.coverImage ?? media?.coverImage ?? "",
    coverImageEn: localized?.en?.coverImage ?? "",
    imagesTh: (localized?.th?.images ?? media?.images ?? []).join("\n"),
    imagesEn: (localized?.en?.images ?? []).join("\n"),
    videoUrl: post.media?.videoUrl ?? "",
    youtubeId: post.media?.youtubeId ?? "",
  };
}

type FormState = {
  id: string;
  itaId: string;
  titleTh: string;
  titleEn: string;
  excerptTh: string;
  excerptEn: string;
  bodyTh: string;
  bodyEn: string;
  categoryTh: string;
  categoryEn: string;
  publishDate: string;
  fileUrl: string;
  fileSize: string;
  coverImageTh: string;
  coverImageEn: string;
  imagesTh: string;
  imagesEn: string;
  videoUrl: string;
  youtubeId: string;
};

/** Media language key → FormState field suffix. */
type MediaLang = "th" | "en";
const mediaField = (
  lang: MediaLang,
  base: "coverImage" | "images",
): "coverImageTh" | "coverImageEn" | "imagesTh" | "imagesEn" =>
  `${base}${lang === "en" ? "En" : "Th"}` as const;

/**
 * Assemble the `media` payload: the per-language cover/gallery go into
 * `media.localized.{th,en}`; the legacy `coverImage`/`images` fields mirror
 * the Thai set so older renderers and cards keep working.
 */
function buildMedia(form: FormState): PostInput["media"] {
  const coverTh = form.coverImageTh.trim() || undefined;
  const coverEn = form.coverImageEn.trim() || undefined;
  const imagesTh = form.imagesTh
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  const imagesEn = form.imagesEn
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    coverImage: coverTh,
    images: imagesTh.length > 0 ? imagesTh : undefined,
    localized: {
      th: {
        coverImage: coverTh,
        images: imagesTh.length > 0 ? imagesTh : undefined,
      },
      en: {
        coverImage: coverEn,
        images: imagesEn.length > 0 ? imagesEn : undefined,
      },
    },
    videoUrl: form.videoUrl.trim() || undefined,
    youtubeId: form.youtubeId.trim() || undefined,
  };
}

export function PostsManager({
  dict,
  lang,
  initialPosts,
  internalUrlOptions,
}: {
  dict: Dictionary;
  lang: Locale;
  initialPosts: PostRow[];
  internalUrlOptions: InternalUrlOption[];
}) {
  const t = dict.admin.posts;
  const router = useRouter();
  const [posts, setPosts] = useState<PostRow[]>(initialPosts);
  const [form, setForm] = useState<FormState | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Temporary value of each language's gallery picker before append. */
  const [galleryPick, setGalleryPick] = useState<{ th: string; en: string }>({
    th: "",
    en: "",
  });
  /** Multi-file upload state — set while files are being uploaded. */
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const coverInputRef = useRef<{ th: HTMLInputElement | null; en: HTMLInputElement | null }>({
    th: null,
    en: null,
  });
  const galleryInputRef = useRef<{ th: HTMLInputElement | null; en: HTMLInputElement | null }>({
    th: null,
    en: null,
  });

  /** POST files to /api/covers; returns the per-file results. */
  async function uploadFiles(
    fileList: FileList | null,
  ): Promise<{ url: string; name: string; error?: string }[]> {
    if (!fileList || fileList.length === 0) return [];
    setUploading(true);
    setUploadError(null);
    try {
      const body = new FormData();
      for (const file of Array.from(fileList)) body.append("file", file);
      const res = await fetch("/api/covers", { method: "POST", body });
      const data = (await res.json().catch(() => null)) as
        | { url?: string; files?: { url: string; name: string; error?: string }[] }
        | null;
      if (!res.ok || !data) {
        setUploadError(t.uploadFailed);
        return [];
      }
      if (data.files) return data.files;
      return data.url ? [{ url: data.url, name: "" }] : [];
    } catch {
      setUploadError(t.uploadFailed);
      return [];
    } finally {
      setUploading(false);
    }
  }

  async function handleCoverUpload(
    lang: MediaLang,
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (!file) return;
    const body = new FormData();
    body.append("file", file);
    body.append("slug", `post-cover-${lang}-${crypto.randomUUID()}`);
    setUploading(true);
    setUploadError(null);
    try {
      const res = await fetch("/api/covers", { method: "POST", body });
      const data = (await res.json().catch(() => null)) as { url?: string } | null;
      if (res.ok && data?.url) set(mediaField(lang, "coverImage"), data.url);
      else setUploadError(t.uploadFailed);
    } catch {
      setUploadError(t.uploadFailed);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleGalleryUpload(
    lang: MediaLang,
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const results = await uploadFiles(event.target.files);
    event.target.value = "";
    const okUrls = results.filter((r) => !r.error && r.url).map((r) => r.url);
    if (okUrls.length > 0) {
      const current = galleryUrlsOf(lang);
      set(
        mediaField(lang, "images"),
        [...new Set([...current, ...okUrls])].join("\n"),
      );
    }
    if (results.some((r) => r.error)) setUploadError(t.uploadFailed);
  }

  /** List filters (client-side — all rows are already loaded). */
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [fromFilter, setFromFilter] = useState("");
  const [toFilter, setToFilter] = useState("");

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

  const categories = Array.from(
    new Set(posts.map((p) => L(p.category, lang))),
  ).sort((a, b) => a.localeCompare(b, lang));

  const activeFilters =
    categoryFilter !== "all" || Boolean(fromFilter) || Boolean(toFilter);

  const visiblePosts = posts.filter((post) => {
    if (categoryFilter !== "all" && L(post.category, lang) !== categoryFilter) {
      return false;
    }
    if (fromFilter && post.publishDate < fromFilter) return false;
    if (toFilter && post.publishDate > toFilter) return false;
    return true;
  });

  function clearFilters() {
    setCategoryFilter("all");
    setFromFilter("");
    setToFilter("");
  }

  const urlGroupLabels = {
    routes: t.urlGroupRoutes,
    pages: t.urlGroupPages,
    dynamic: t.urlGroupDynamic,
  };

  const galleryUrlsOf = (lang: MediaLang): string[] =>
    (form ? (form[mediaField(lang, "images")] as string).split("\n") : [])
      .map((s) => s.trim())
      .filter(Boolean);

  // Auto-fill the attachment size from the file itself — same-origin URLs
  // (e.g. /api/covers/…) answer a HEAD request with `content-length`, so the
  // size field never needs to be typed by hand. External URLs are skipped
  // (CORS would block the probe); clearing the URL clears the size too.
  useEffect(() => {
    const url = form?.fileUrl?.trim() ?? "";
    // External URLs are skipped (CORS would block the probe); clearing the
    // URL is handled in the field's onChange (no setState in the effect).
    if (!url || !url.startsWith("/")) return;
    let cancelled = false;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(url, {
          method: "HEAD",
          signal: controller.signal,
        });
        const length = res.headers.get("content-length");
        if (!cancelled && length && !Number.isNaN(Number(length))) {
          setForm((f) =>
            f ? { ...f, fileSize: formatBytes(Number(length)) } : f,
          );
        }
      } catch {
        // Unreachable / CORS-blocked — leave the field as it is.
      }
    }, 400);
    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(timer);
    };
  }, [form?.fileUrl]);

  function appendGalleryImage(lang: MediaLang, url: string) {
    const trimmed = url.trim();
    if (!trimmed) return;
    const current = galleryUrlsOf(lang);
    set(
      mediaField(lang, "images"),
      [...new Set([...current, trimmed])].join("\n"),
    );
    setGalleryPick((p) => ({ ...p, [lang]: "" }));
  }

  function removeGalleryImage(lang: MediaLang, url: string) {
    set(
      mediaField(lang, "images"),
      galleryUrlsOf(lang).filter((u) => u !== url).join("\n"),
    );
  }

  function startCreate() {
    setEditingId(null);
    setError(null);
    setForm({
      id: "",
      itaId: "",
      titleTh: "",
      titleEn: "",
      excerptTh: "",
      excerptEn: "",
      bodyTh: "",
      bodyEn: "",
      categoryTh: "",
      categoryEn: "",
      publishDate: new Date().toISOString().slice(0, 10),
      fileUrl: "",
      fileSize: "",
      coverImageTh: "",
      coverImageEn: "",
      imagesTh: "",
      imagesEn: "",
      videoUrl: "",
      youtubeId: "",
    });
  }

  function startEdit(post: PostRow) {
    setEditingId(post.id);
    setError(null);
    setForm(toForm(post));
  }

  function cancel() {
    setForm(null);
    setEditingId(null);
    setError(null);
  }

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => (f ? { ...f, [key]: value } : f));
  }

  async function handleSave() {
    if (!form) return;
    setBusy(true);
    setError(null);
    const input: PostInput = {
      id: form.id.trim(),
      itaId: form.itaId.trim() || undefined,
      title: { th: form.titleTh.trim(), en: form.titleEn.trim() || form.titleTh.trim() },
      excerpt: { th: form.excerptTh.trim(), en: form.excerptEn.trim() || form.excerptTh.trim() },
      body: { th: form.bodyTh.trim(), en: form.bodyEn.trim() || form.bodyTh.trim() },
      category: { th: form.categoryTh.trim(), en: form.categoryEn.trim() || form.categoryTh.trim() },
      publishDate: form.publishDate,
      fileUrl: form.fileUrl.trim() || undefined,
      fileSize: form.fileSize.trim() || undefined,
      media: buildMedia(form),
    };
    const result = editingId
      ? await updatePost(editingId, input)
      : await createPost(input);
    setBusy(false);
    if (result.ok) {
      const fresh = await listPosts();
      setPosts(fresh);
      setForm(null);
      setEditingId(null);
      router.refresh();
    } else {
      setError(t.errors[result.error] ?? result.error);
    }
  }

  async function handleDelete(post: PostRow) {
    if (!window.confirm(t.deleteConfirm.replace("{name}", L(post.title, lang)))) return;
    setBusy(true);
    setError(null);
    const result = await deletePost(post.id);
    setBusy(false);
    if (result.ok) {
      setPosts((current) => current.filter((p) => p.id !== post.id));
      router.refresh();
    } else {
      setError(t.errors[result.error] ?? result.error);
    }
  }

  /** Cover + gallery editors for one language (ไทย / English). */
  function renderMediaSection(lang: MediaLang) {
    const isEn = lang === "en";
    const langLabel = isEn ? t.mediaLangEn : t.mediaLangTh;
    const coverKey = mediaField(lang, "coverImage");
    const imagesKey = mediaField(lang, "images");
    const cover = form ? (form[coverKey] as string) : "";
    const urls = galleryUrlsOf(lang);
    const pick = galleryPick[lang];

    return (
      <>
        <Field label={`${t.coverImageLabel} · ${langLabel}`}>
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <InternalUrlPicker
                id={`post-cover-image-${lang}`}
                value={cover}
                onChange={(value) => set(coverKey, value)}
                options={internalUrlOptions}
                placeholder={t.coverImagePlaceholder}
                groupLabels={urlGroupLabels}
                emptyLabel={t.urlEmpty}
                openLabel={t.openLabel}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              className="mt-px shrink-0"
              disabled={uploading}
              onClick={() => coverInputRef.current[lang]?.click()}
            >
              {uploading ? (
                <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden />
              ) : (
                <Upload className="mr-1.5 size-4" aria-hidden />
              )}
              {t.uploadCoverAction}
            </Button>
            <input
              ref={(node) => {
                coverInputRef.current[lang] = node;
              }}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => handleCoverUpload(lang, event)}
            />
          </div>
          {cover.trim() && (
            <div className="relative mt-2 inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <Image
                src={cover.trim()}
                width={120}
                height={60}
                alt={t.coverImagePreview}
                className="h-24 w-40 rounded-lg border border-border object-cover"
              />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute -top-2 -right-2 size-6 rounded-full"
                aria-label={t.removeImageAction}
                onClick={() => set(coverKey, "")}
              >
                <X className="size-3" aria-hidden />
              </Button>
            </div>
          )}
        </Field>

        <div className="sm:col-span-2">
          <Field label={`${t.imagesLabel} · ${langLabel}`}>
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <InternalUrlPicker
                  id={`post-gallery-image-${lang}`}
                  value={pick}
                  onChange={(value) =>
                    setGalleryPick((p) => ({ ...p, [lang]: value }))
                  }
                  options={internalUrlOptions}
                  placeholder={t.imagesPickPlaceholder}
                  groupLabels={urlGroupLabels}
                  emptyLabel={t.urlEmpty}
                  openLabel={t.openLabel}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                className="mt-px shrink-0"
                disabled={!pick.trim()}
                onClick={() => appendGalleryImage(lang, pick)}
              >
                <Plus className="mr-1.5 size-4" aria-hidden />
                {t.addImageAction}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="mt-px shrink-0"
                disabled={uploading}
                onClick={() => galleryInputRef.current[lang]?.click()}
                title={t.uploadImagesAction}
              >
                {uploading ? (
                  <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden />
                ) : (
                  <Upload className="mr-1.5 size-4" aria-hidden />
                )}
                {t.uploadImagesAction}
              </Button>
              <input
                ref={(node) => {
                  galleryInputRef.current[lang] = node;
                }}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(event) => handleGalleryUpload(lang, event)}
              />
            </div>
            {uploading && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin" aria-hidden />
                {t.uploadingLabel}
              </p>
            )}
            {uploadError && (
              <p role="alert" className="mt-1.5 text-xs text-destructive">
                {uploadError}
              </p>
            )}

            {urls.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {urls.map((url) => (
                  <div
                    key={url}
                    className="group relative overflow-hidden rounded-lg border border-border"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <Image src={url} alt="" width={120} height={60} className="h-20 w-full object-cover" />
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      className="absolute top-1 right-1 size-6 rounded-full opacity-0 transition-opacity group-hover:opacity-100"
                      aria-label={t.removeImageAction}
                      onClick={() => removeGalleryImage(lang, url)}
                    >
                      <X className="size-3" aria-hidden />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <Textarea
              value={form ? (form[imagesKey] as string) : ""}
              onChange={(e) => set(imagesKey, e.target.value)}
              placeholder={t.imagesPlaceholder}
              rows={3}
              className="mt-3"
            />
          </Field>
        </div>
      </>
    );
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

      {form && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-foreground">
              <FilePlus2 className="size-4 text-primary" aria-hidden />
              {editingId ? t.editTitle : t.createTitle}
            </h2>
            <Button type="button" variant="ghost" size="icon" onClick={cancel} aria-label={t.cancelAction}>
              <X className="size-4" aria-hidden />
            </Button>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field label={t.idLabel}>
              <Input
                value={form.id}
                onChange={(e) => set("id", e.target.value)}
                placeholder={t.idPlaceholder}
                disabled={Boolean(editingId)}
              />
            </Field>
            <Field label={t.publishDateLabel}>
              <Input
                type="date"
                value={form.publishDate}
                onChange={(e) => set("publishDate", e.target.value)}
              />
            </Field>

            <Field label={t.titleLabel}>
              <Input
                value={form.titleTh}
                onChange={(e) => set("titleTh", e.target.value)}
                placeholder="ชื่อข่าว (ไทย)"
              />
            </Field>
            <Field label={t.titleLabelEn}>
              <Input
                value={form.titleEn}
                onChange={(e) => set("titleEn", e.target.value)}
                placeholder="Title (English)"
              />
            </Field>

            <Field label={t.excerptLabel}>
              <Textarea
                value={form.excerptTh}
                onChange={(e) => set("excerptTh", e.target.value)}
                placeholder={t.excerptPlaceholder}
                rows={2}
              />
            </Field>
            <Field label={t.excerptLabelEn}>
              <Textarea
                value={form.excerptEn}
                onChange={(e) => set("excerptEn", e.target.value)}
                rows={2}
              />
            </Field>

            <Field label={t.bodyLabel}>
              <Textarea
                value={form.bodyTh}
                onChange={(e) => set("bodyTh", e.target.value)}
                placeholder={t.bodyPlaceholder}
                rows={5}
              />
            </Field>
            <Field label={t.bodyLabelEn}>
              <Textarea
                value={form.bodyEn}
                onChange={(e) => set("bodyEn", e.target.value)}
                rows={5}
              />
            </Field>

            <Field label={t.categoryLabel}>
              <Input
                value={form.categoryTh}
                onChange={(e) => set("categoryTh", e.target.value)}
                placeholder={t.categoryPlaceholder}
              />
            </Field>
            <Field label={t.categoryLabelEn}>
              <Input
                value={form.categoryEn}
                onChange={(e) => set("categoryEn", e.target.value)}
              />
            </Field>

            <Field label={t.fileUrlLabel}>
              <Input
                value={form.fileUrl}
                onChange={(e) => {
                  const value = e.target.value;
                  set("fileUrl", value);
                  // The size is derived from the file itself — clear it when
                  // the URL is emptied so a stale size is never kept.
                  if (!value.trim() && form.fileSize) set("fileSize", "");
                }}
                placeholder={t.fileUrlPlaceholder}
              />
            </Field>
            <Field label={t.fileSizeLabel}>
              <Input
                value={form.fileSize}
                onChange={(e) => set("fileSize", e.target.value)}
                placeholder={t.fileSizePlaceholder}
              />
            </Field>

            {renderMediaSection("th")}
            <Field label={t.youtubeLabel}>
              <Input
                value={form.youtubeId}
                onChange={(e) => set("youtubeId", e.target.value)}
                placeholder={t.youtubePlaceholder}
              />
            </Field>

            <Field label={t.videoUrlLabel}>
              <Input
                value={form.videoUrl}
                onChange={(e) => set("videoUrl", e.target.value)}
                placeholder={t.videoUrlPlaceholder}
              />
            </Field>
            <Field label={t.itaIdLabel}>
              <Input
                value={form.itaId}
                onChange={(e) => set("itaId", e.target.value)}
                placeholder={t.itaIdPlaceholder}
              />
            </Field>

            {renderMediaSection("en")}
          </div>

          <div className="mt-6 flex items-center justify-end gap-2">
            <Button type="button" variant="outline" onClick={cancel} disabled={busy}>
              {t.cancelAction}
            </Button>
            <Button type="button" onClick={handleSave} disabled={busy}>
              {busy && <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden />}
              {t.saveAction}
            </Button>
          </div>
        </div>
      )}

      {!form && (
        <>
          {/* Filter bar — category + publish-date range (quick presets above
              the date pickers, same pattern as the audit-logs page) */}
          <div className="mb-6 rounded-2xl border border-border bg-card p-4 shadow-sm">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <Label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  {t.categoryFilterLabel}
                </Label>
                <Select
                  value={categoryFilter}
                  onValueChange={(v) => setCategoryFilter(v ?? "all")}
                >
                  <SelectTrigger className="w-full" aria-label={t.categoryFilterLabel}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t.categoryAll}</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  {t.dateFromLabel}
                </Label>
                <Input
                  type="date"
                  value={fromFilter}
                  onChange={(e) => setFromFilter(e.target.value)}
                  className="h-9"
                />
              </div>

              <div>
                <Label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  {t.dateToLabel}
                </Label>
                <Input
                  type="date"
                  value={toFilter}
                  onChange={(e) => setToFilter(e.target.value)}
                  className="h-9"
                />
              </div>

              <div className="flex flex-wrap items-end gap-1.5">
                {quickRanges.map((range) => {
                  const isActive =
                    fromFilter === range.from && toFilter === range.to;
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
                      onClick={() => {
                        setFromFilter(range.from);
                        setToFilter(range.to);
                      }}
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
                    {t.clearLabel}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              {t.listHint}
              {activeFilters && (
                <span className="ml-2 font-medium text-foreground">
                  {visiblePosts.length} / {posts.length}
                </span>
              )}
            </p>
            <Button type="button" onClick={startCreate}>
              <FilePlus2 className="mr-1.5 size-4" aria-hidden />
              {t.createAction}
            </Button>
          </div>

          {posts.length === 0 ? (
            <p className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
              {t.listEmpty}
            </p>
          ) : visiblePosts.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
              {t.filterNoResults}
            </p>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      <th className="px-4 py-3">{t.titleLabel}</th>
                      <th className="px-4 py-3">{t.categoryLabel}</th>
                      <th className="px-4 py-3">{t.publishDateLabel}</th>
                      <th className="px-4 py-3">{t.mediaCol}</th>
                      <th className="px-4 py-3 text-right">{t.actionsCol}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visiblePosts.map((post) => (
                      <tr
                        key={post.id}
                        className="border-b border-border last:border-0 hover:bg-muted/20"
                      >
                        <td className="max-w-[320px] px-4 py-3">
                          <p className="truncate font-medium text-foreground">
                            {L(post.title, lang)}
                          </p>
                          <p className="truncate font-mono text-xs text-muted-foreground">
                            {post.id}
                            {post.itaId ? ` · ${post.itaId}` : ""}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline">{L(post.category, lang)}</Badge>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                          {post.publishDate}
                        </td>
                        <td className="px-4 py-3">
                          {(post.media?.coverImage ||
                          post.media?.images?.length ||
                          post.media?.localized?.th?.coverImage ||
                          post.media?.localized?.en?.coverImage ||
                          post.media?.localized?.th?.images?.length ||
                          post.media?.localized?.en?.images?.length ||
                          post.media?.videoUrl ||
                          post.media?.youtubeId) ? (
                            <Badge variant="secondary">
                              <ImageIcon className="mr-1 size-3" aria-hidden />
                              {t.hasMedia}
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={busy}
                              onClick={() => startEdit(post)}
                            >
                              <Pencil className="mr-1.5 size-3.5" aria-hidden />
                              {t.editAction}
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-8 text-muted-foreground hover:text-destructive"
                              disabled={busy}
                              aria-label={t.deleteAction}
                              onClick={() => handleDelete(post)}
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
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** Human-readable byte size — "350 B", "1.2 MB", … */
function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value >= 10 || unit === 0 ? Math.round(value) : value.toFixed(1)} ${units[unit]}`;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 block text-sm font-medium text-foreground">{label}</Label>
      {children}
    </div>
  );
}
