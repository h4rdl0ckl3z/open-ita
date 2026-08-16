"use client";

import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useMemo, useState } from "react";
import {
  Bold,
  CheckCircle2,
  Code,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Plus,
  Quote,
  Redo2,
  Save,
  Strikethrough,
  Trash2,
  Undo2,
  XCircle,
} from "lucide-react";

import { saveItaPostContent } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  getItaComponentsTemplate,
  getItaManualChecklist,
} from "@/lib/ita-data-components";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/i18n/request";
import type { ItaDocument } from "@/types/ita";
import type {
  ItaComponentStatus,
  ItaDataComponent,
  ItaPostContent,
  LocalizedText,
} from "@/types/open-ita";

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

/** One editable row of the structured องค์ประกอบด้านข้อมูล checklist. */
function ComponentRow({
  component,
  requirements,
  dict,
  onChange,
  onRemove,
  canRemove,
}: {
  component: ItaDataComponent;
  /** The manual's requirement bullets (สิ่งที่ต้องแสดง) for this component, if it is a manual item. */
  requirements?: LocalizedText[];
  dict: Dictionary;
  onChange: (next: ItaDataComponent) => void;
  onRemove: () => void;
  canRemove: boolean;
}) {
  const t = dict.admin.itaContent;
  const statuses = Object.keys(t.statuses) as ItaComponentStatus[];
  return (
    <fieldset className="space-y-3 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-xs font-medium text-primary">
            {t.componentCodeLabel}: {component.code}
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={onRemove}
          disabled={!canRemove}
          aria-label={t.componentRemoveLabel}
        >
          <Trash2 aria-hidden />
          {t.componentRemoveLabel}
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">
            {t.componentTitleLabel} (ไทย)
          </span>
          <Input
            value={component.title.th}
            onChange={(event) =>
              onChange({
                ...component,
                title: { ...component.title, th: event.target.value },
              })
            }
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">
            {t.componentTitleLabel} (English)
          </span>
          <Input
            value={component.title.en}
            onChange={(event) =>
              onChange({
                ...component,
                title: { ...component.title, en: event.target.value },
              })
            }
          />
        </label>
      </div>

      {requirements && requirements.length > 0 && (
        <div className="rounded-lg border border-dashed border-border bg-muted/40 p-3">
          <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
            {t.componentRequirementsLabel}
          </span>
          <ul className="space-y-1.5">
            {requirements.map((requirement, index) => (
              <li
                key={index}
                className="flex gap-2 text-xs leading-relaxed text-muted-foreground"
              >
                <CheckCircle2 className="mt-0.5 size-3 shrink-0 text-primary" aria-hidden />
                <span>
                  <span className="text-foreground">{requirement.th}</span>
                  {requirement.en && (
                    <span className="block text-muted-foreground">{requirement.en}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <label className="block">
        <span className="mb-1 block text-xs font-medium text-muted-foreground">
          {t.componentStatusLabel}
        </span>
        <Select
          value={component.status}
          onValueChange={(value) =>
            onChange({
              ...component,
              status: value as ItaComponentStatus,
            })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {statuses.map((status) => (
              <SelectItem key={status} value={status}>
                {t.statuses[status]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>

      <div>
        <span className="mb-1 block text-xs font-medium text-muted-foreground">
          {t.componentFilesLabel}
        </span>
        <div className="space-y-2">
          {component.fileUrls.map((url, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                value={url}
                placeholder="https://…"
                onChange={(event) => {
                  const fileUrls = [...component.fileUrls];
                  fileUrls[index] = event.target.value;
                  onChange({ ...component, fileUrls });
                }}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={t.componentRemoveFileLabel}
                onClick={() => {
                  const fileUrls = component.fileUrls.filter(
                    (_, i) => i !== index,
                  );
                  onChange({ ...component, fileUrls });
                }}
              >
                <XCircle aria-hidden />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() =>
              onChange({ ...component, fileUrls: [...component.fileUrls, ""] })
            }
          >
            <Plus aria-hidden />
            {t.componentAddFileLabel}
          </Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">
            {t.componentNotesLabel} (ไทย)
          </span>
          <Textarea
            rows={2}
            value={component.notes?.th ?? ""}
            onChange={(event) =>
              onChange({
                ...component,
                notes: { ...(component.notes ?? { th: "", en: "" }), th: event.target.value },
              })
            }
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">
            {t.componentNotesLabel} (English)
          </span>
          <Textarea
            rows={2}
            value={component.notes?.en ?? ""}
            onChange={(event) =>
              onChange({
                ...component,
                notes: { ...(component.notes ?? { th: "", en: "" }), en: event.target.value },
              })
            }
          />
        </label>
      </div>
    </fieldset>
  );
}

/**
 * Bilingual (TH/EN) Tiptap editor + structured องค์ประกอบด้านข้อมูล checklist
 * for an ITA indicator topic — the content entry page behind `/[lang]/[itaId]`.
 * Each locale keeps its own editor instance alive (Tabs `keepMounted`), so
 * switching tabs never loses work. "Save" upserts the composed body AND the
 * component checklist onto the post linked by `posts.ita_id` via the
 * `saveItaPostContent` server action.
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

  const initialComponents = useMemo(
    () =>
      initialContent?.components ??
      getItaComponentsTemplate(itaId, document.title),
    [initialContent, itaId, document.title],
  );
  const [components, setComponents] =
    useState<ItaDataComponent[]>(initialComponents);

  // The manual's requirement bullets (สิ่งที่ต้องแสดง) keyed by manual item
  // code (o1…o26) — read-only guidance for the component rows that match.
  const requirementsByCode = useMemo(() => {
    const map = new Map<string, LocalizedText[]>();
    for (const item of getItaManualChecklist(itaId)) {
      map.set(item.code, item.requirements);
    }
    return map;
  }, [itaId]);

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

  function updateComponent(index: number, next: ItaDataComponent) {
    setComponents((current) =>
      current.map((component, i) => (i === index ? next : component)),
    );
  }
  function removeComponent(index: number) {
    setComponents((current) =>
      current.filter((_, i) => i !== index),
    );
  }
  function addComponent() {
    const code = `custom-${Date.now()}`;
    setComponents((current) => [
      ...current,
      {
        code,
        title: { th: "", en: "" },
        status: "pending",
        fileUrls: [],
      },
    ]);
  }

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
          components,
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
      <Tabs defaultValue="components">
        <TabsList>
          <TabsTrigger value="components">{t.componentsTab}</TabsTrigger>
          <TabsTrigger value="th">{t.thTab}</TabsTrigger>
          <TabsTrigger value="en">{t.enTab}</TabsTrigger>
        </TabsList>

        <TabsContent value="components" keepMounted>
          <div className="space-y-4">
            <p className="text-xs leading-relaxed text-muted-foreground">
              {t.componentsHint}
            </p>
            {components.length === 0 && (
              <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                {t.emptyHint}
              </p>
            )}
            {components.map((component, index) => (
              <ComponentRow
                key={component.code}
                component={component}
                requirements={requirementsByCode.get(component.code)}
                dict={dict}
                onChange={(next) => updateComponent(index, next)}
                onRemove={() => removeComponent(index)}
                canRemove={components.length > 1}
              />
            ))}
            <Button type="button" variant="outline" onClick={addComponent}>
              <Plus aria-hidden />
              {t.componentAddLabel}
            </Button>
          </div>
        </TabsContent>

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
