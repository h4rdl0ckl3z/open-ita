"use client";

import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import {
  Bold,
  CheckCircle2,
  Code,
  ExternalLink,
  Eye,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Save,
  Strikethrough,
  Undo2,
  XCircle,
} from "lucide-react";

import { savePageContent } from "@/app/actions/page-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getLocalizedText } from "@/lib/i18n-utils";
import { renderTiptap } from "@/lib/tiptap-render";
import { cn } from "@/lib/utils";
import type { PagesRow } from "@/db/schema/pages";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";

const EMPTY_DOC = { type: "doc", content: [{ type: "paragraph" }] };

/** Normalize a page slug: lowercase, spaces → dashes, strip disallowed chars. */
function normalizeSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\-_]/g, "");
}

/** A single toolbar toggle — applies a command and reflects its active state. */
function ToolbarButton({
  editor,
  label,
  onClick,
  active,
  children,
}: {
  editor: Editor | null;
  label: string;
  onClick: () => void;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={!editor}
      onMouseDown={(event) => {
        // Keep focus in the editor when clicking toolbar buttons.
        event.preventDefault();
        onClick();
      }}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-40",
        active && "bg-primary/10 text-primary hover:bg-primary/15",
      )}
    >
      {children}
    </button>
  );
}

/** The shared StarterKit toolbar (mirrors the ITA content editor). */
function Toolbar({ editor, dict }: { editor: Editor | null; dict: Dictionary }) {
  const t = dict.admin.itaContent.toolbar;
  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-border p-1.5">
      <ToolbarButton
        editor={editor}
        label={t.bold}
        active={editor?.isActive("bold") ?? false}
        onClick={() => editor?.chain().focus().toggleBold().run()}
      >
        <Bold className="size-4" aria-hidden />
      </ToolbarButton>
      <ToolbarButton
        editor={editor}
        label={t.italic}
        active={editor?.isActive("italic") ?? false}
        onClick={() => editor?.chain().focus().toggleItalic().run()}
      >
        <Italic className="size-4" aria-hidden />
      </ToolbarButton>
      <ToolbarButton
        editor={editor}
        label={t.strike}
        active={editor?.isActive("strike") ?? false}
        onClick={() => editor?.chain().focus().toggleStrike().run()}
      >
        <Strikethrough className="size-4" aria-hidden />
      </ToolbarButton>
      <span aria-hidden className="mx-1 h-5 w-px bg-border" />
      <ToolbarButton
        editor={editor}
        label={t.heading2}
        active={editor?.isActive("heading", { level: 2 }) ?? false}
        onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
      >
        <Heading2 className="size-4" aria-hidden />
      </ToolbarButton>
      <ToolbarButton
        editor={editor}
        label={t.heading3}
        active={editor?.isActive("heading", { level: 3 }) ?? false}
        onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
      >
        <Heading3 className="size-4" aria-hidden />
      </ToolbarButton>
      <span aria-hidden className="mx-1 h-5 w-px bg-border" />
      <ToolbarButton
        editor={editor}
        label={t.bulletList}
        active={editor?.isActive("bulletList") ?? false}
        onClick={() => editor?.chain().focus().toggleBulletList().run()}
      >
        <List className="size-4" aria-hidden />
      </ToolbarButton>
      <ToolbarButton
        editor={editor}
        label={t.orderedList}
        active={editor?.isActive("orderedList") ?? false}
        onClick={() => editor?.chain().focus().toggleOrderedList().run()}
      >
        <ListOrdered className="size-4" aria-hidden />
      </ToolbarButton>
      <ToolbarButton
        editor={editor}
        label={t.quote}
        active={editor?.isActive("blockquote") ?? false}
        onClick={() => editor?.chain().focus().toggleBlockquote().run()}
      >
        <Quote className="size-4" aria-hidden />
      </ToolbarButton>
      <ToolbarButton
        editor={editor}
        label={t.code}
        active={editor?.isActive("codeBlock") ?? false}
        onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
      >
        <Code className="size-4" aria-hidden />
      </ToolbarButton>
      <span aria-hidden className="mx-1 h-5 w-px bg-border" />
      <ToolbarButton
        editor={editor}
        label={t.undo}
        active={false}
        onClick={() => editor?.chain().focus().undo().run()}
      >
        <Undo2 className="size-4" aria-hidden />
      </ToolbarButton>
      <ToolbarButton
        editor={editor}
        label={t.redo}
        active={false}
        onClick={() => editor?.chain().focus().redo().run()}
      >
        <Redo2 className="size-4" aria-hidden />
      </ToolbarButton>
    </div>
  );
}

/**
 * Admin editor for Tiptap pages (`refactorCode/tiptap.md`). Bilingual (TH/EN)
 * WYSIWYG editors over the `pages` table: edit slug + localized titles, compose
 * each locale's body with TipTap, see a live preview rendered through
 * `renderTiptap` (the same server renderer the public pages use), and persist
 * via `savePageContent` (admin-guarded server action, audit-logged).
 */
export function PageEditor({
  dict,
  lang,
  initialPage,
  initialSlug,
  initialPreviewHtml,
}: {
  dict: Dictionary;
  lang: Locale;
  initialPage: PagesRow | null;
  initialSlug: string;
  /** Server-rendered preview of the saved content (via `renderTiptap`). */
  initialPreviewHtml?: { th: string; en: string };
}) {
  const t = dict.admin.pageEditor;
  const router = useRouter();
  const [slug, setSlug] = useState(initialSlug);
  const [titleTh, setTitleTh] = useState(initialPage?.title.th ?? "");
  const [titleEn, setTitleEn] = useState(initialPage?.title.en ?? "");
  const [activeTab, setActiveTab] = useState("th");
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<{
    kind: "saved" | "error";
    message: string;
  } | null>(null);

  // Live preview per locale — re-rendered through `renderTiptap` whenever the
  // matching editor changes, so the preview shows the exact HTML that the
  // public page would render.
  const [previewHtml, setPreviewHtml] = useState<{ th: string; en: string }>(
    () =>
      initialPreviewHtml ?? {
        th: initialPage ? renderTiptap(initialPage.content.th) : "",
        en: initialPage ? renderTiptap(initialPage.content.en) : "",
      },
  );

  const thEditor = useEditor({
    extensions: [StarterKit],
    content: initialPage?.content.th ?? EMPTY_DOC,
    immediatelyRender: false,
    onUpdate: () =>
      setPreviewHtml((prev) => ({
        ...prev,
        th: thEditor ? renderTiptap(thEditor.getJSON()) : "",
      })),
  });
  const enEditor = useEditor({
    extensions: [StarterKit],
    content: initialPage?.content.en ?? EMPTY_DOC,
    immediatelyRender: false,
    onUpdate: () =>
      setPreviewHtml((prev) => ({
        ...prev,
        en: enEditor ? renderTiptap(enEditor.getJSON()) : "",
      })),
  });

  /**
   * Draft-aware full preview: stash the unsaved Tiptap HTML (already rendered
   * via `renderTiptap`) in sessionStorage, then open the preview route in a
   * new tab — the new tab receives this tab's sessionStorage copy, so it
   * shows the current draft, not the saved DB row.
   */
  const openFullPreview = useCallback(() => {
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : String(Date.now());
    const draft = {
      title: getLocalizedText({ th: titleTh, en: titleEn }, lang),
      html: previewHtml[activeTab as "th" | "en"] ?? "",
      lang: activeTab as "th" | "en",
    };
    try {
      sessionStorage.setItem(`tp-preview-${id}`, JSON.stringify(draft));
    } catch {
      // Storage unavailable (e.g. private mode) — the preview tab will just
      // show the "no draft" notice.
    }
    window.open(
      `/${lang}/preview/tiptap?id=${id}`,
      "_blank",
      "noopener,noreferrer",
    );
  }, [titleTh, titleEn, lang, activeTab, previewHtml]);

  async function handleSave() {
    if (!thEditor || !enEditor) return;
    const normalizedSlug = normalizeSlug(slug);
    if (!normalizedSlug) {
      setResult({ kind: "error", message: t.saveErrorLabel });
      return;
    }
    setSaving(true);
    setResult(null);
    try {
      const response = await savePageContent({
        slug: normalizedSlug,
        // Current slug when editing, so the action can rename the row and
        // reject slug collisions across pages/dynamic_pages (see action).
        previousSlug: initialSlug || undefined,
        title: { th: titleTh.trim(), en: titleEn.trim() },
        tiptapContent: {
          th: thEditor.getJSON(),
          en: enEditor.getJSON(),
        },
      });
      if (response.ok) {
        setResult({ kind: "saved", message: t.savedLabel });
        // Editing an existing page under a new slug? Move the admin URL to
        // the canonical one so further saves target the same page.
        if (normalizedSlug !== initialSlug) {
          router.replace(`/${lang}/admin/pages/${normalizedSlug}`);
        } else {
          router.refresh();
        }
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
      {/* Page identity */}
      <div className="grid gap-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">
            {t.slugLabel}
          </span>
          <Input
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            placeholder="about"
            aria-describedby="page-slug-hint"
            className="font-mono"
          />
          <span
            id="page-slug-hint"
            className="mt-1 block text-xs text-muted-foreground"
          >
            {t.slugHint}
          </span>
        </label>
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

      {/* Bilingual editors */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="th">{t.thTab}</TabsTrigger>
          <TabsTrigger value="en">{t.enTab}</TabsTrigger>
        </TabsList>

        <TabsContent value="th" keepMounted>
          <div className="overflow-hidden rounded-xl border border-border bg-background">
            <Toolbar editor={thEditor} dict={dict} />
            <EditorContent editor={thEditor} className="prose-ita" />
          </div>
        </TabsContent>
        <TabsContent value="en" keepMounted>
          <div className="overflow-hidden rounded-xl border border-border bg-background">
            <Toolbar editor={enEditor} dict={dict} />
            <EditorContent editor={enEditor} className="prose-ita" />
          </div>
        </TabsContent>
      </Tabs>

      {/* Live preview — rendered through the Tiptap renderer */}
      <section>
        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-foreground">
          <Eye className="size-4 text-primary" aria-hidden />
          {t.previewLabel}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="ml-auto gap-1.5"
            disabled={!thEditor || !enEditor}
            onClick={openFullPreview}
          >
            <ExternalLink className="size-3.5" aria-hidden />
            {t.openFullPreview}
          </Button>
        </h2>
        <div className="prose-ita mt-3 rounded-2xl border border-border bg-card p-5 sm:p-8">
          {previewHtml[activeTab as "th" | "en"] ? (
            <div
              dangerouslySetInnerHTML={{
                __html: previewHtml[activeTab as "th" | "en"],
              }}
            />
          ) : (
            <p className="text-sm text-muted-foreground">{t.previewEmpty}</p>
          )}
        </div>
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
        <Button onClick={handleSave} disabled={saving || !thEditor || !enEditor}>
          <Save data-icon="inline-start" aria-hidden />
          {saving ? t.savingLabel : t.saveLabel}
        </Button>
      </div>
    </div>
  );
}
