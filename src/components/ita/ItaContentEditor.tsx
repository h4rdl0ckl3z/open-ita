"use client";

import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useState } from "react";
import {
  Bold,
  CheckCircle2,
  Code,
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

import { saveItaPostContent } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/i18n/request";
import type { ItaDocument, ItaPostContent } from "@/types/open-ita";

const EMPTY_DOC = { type: "doc", content: [{ type: "paragraph" }] };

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

function EditorPane({
  label,
  editor,
  dict,
}: {
  label: string;
  editor: Editor | null;
  dict: Dictionary;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium text-muted-foreground">{label}</p>
      <div className="overflow-hidden rounded-xl border border-border bg-background">
        <Toolbar editor={editor} dict={dict} />
        <EditorContent editor={editor} className="prose-ita" />
      </div>
    </div>
  );
}

/**
 * Bilingual (TH/EN) Tiptap editor for an ITA indicator topic — the content
 * entry page behind `/[lang]/[itaId]`. Each locale keeps its own editor
 * instance alive (Tabs `keepMounted`), so switching tabs never loses work.
 * "Save" upserts the composed body onto the post linked by `posts.ita_id`
 * via the `saveItaPostContent` server action.
 */
export function ItaContentEditor({
  dict,
  itaId,
  document,
  initialContent,
}: {
  dict: Dictionary;
  itaId: string;
  document: ItaDocument;
  initialContent?: ItaPostContent;
}) {
  const t = dict.admin.itaContent;
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<{
    kind: "saved" | "error";
    message: string;
  } | null>(null);

  const sharedExtensions = [StarterKit];

  const thEditor = useEditor({
    extensions: sharedExtensions,
    content: initialContent?.th ?? EMPTY_DOC,
    immediatelyRender: false,
  });
  const enEditor = useEditor({
    extensions: sharedExtensions,
    content: initialContent?.en ?? EMPTY_DOC,
    immediatelyRender: false,
  });

  async function handleSave() {
    if (!thEditor || !enEditor) return;
    setSaving(true);
    setResult(null);
    try {
      const response = await saveItaPostContent({
        itaId,
        document,
        content: {
          th: thEditor.getJSON(),
          en: enEditor.getJSON(),
        },
      });
      if (response.ok) {
        setResult({ kind: "saved", message: t.savedLabel });
      } else {
        setResult({
          kind: "error",
          message: response.errors?.[0] ?? t.saveErrorLabel,
        });
      }
    } catch {
      setResult({ kind: "error", message: t.saveErrorLabel });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-8 space-y-6">
      <Tabs defaultValue="th">
        <TabsList>
          <TabsTrigger value="th">{t.thTab}</TabsTrigger>
          <TabsTrigger value="en">{t.enTab}</TabsTrigger>
        </TabsList>
        <TabsContent value="th" keepMounted>
          <EditorPane label={t.thLabel} editor={thEditor} dict={dict} />
        </TabsContent>
        <TabsContent value="en" keepMounted>
          <EditorPane label={t.enLabel} editor={enEditor} dict={dict} />
        </TabsContent>
      </Tabs>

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
          {!result &&
            thEditor &&
            enEditor &&
            thEditor.isEmpty &&
            enEditor.isEmpty && (
              <span className="text-muted-foreground">{t.emptyHint}</span>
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
