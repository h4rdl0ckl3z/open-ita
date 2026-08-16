"use client";

import { useState } from "react";
import { Eye, Plus, Trash2 } from "lucide-react";

import { saveDynamicPage } from "@/app/actions/dynamic-page-actions";
import { PageRenderer } from "@/components/builder/page-renderer";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { DynamicPageRow } from "@/db/schema/navigation";
import type { DynamicBlock } from "@/db/schema/navigation";
import type { Dictionary } from "@/i18n/request";
import type { LocalizedText } from "@/types/open-ita";

const BLOCK_TYPES: DynamicBlock["type"][] = [
  "text",
  "accordion",
  "file_list",
  "embed_url",
  "gallery",
  "custom_html",
];

/** A friendly JSON.stringify of the serialized Craft.js tree. */
function formatLayout(nodes: unknown): string {
  try {
    return JSON.stringify(nodes ?? { ROOT: { type: { resolvedName: "ContainerNode" }, nodes: [], props: {}, displayName: "Container", custom: {}, hidden: false, linkedNodes: {}, parent: null } }, null, 2);
  } catch {
    return "{}";
  }
}

/** Normalize an unknown layout payload into a valid JSON object. */
function parseLayout(json: string): Record<string, unknown> | null {
  try {
    const parsed = JSON.parse(json);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

export function DynamicPageEditor({
  dict,
  initialPage,
  initialSlug,
}: {
  dict: Dictionary;
  initialPage: DynamicPageRow | null;
  initialSlug: string;
}) {
  const t = dict.admin.dynamicPageEditor;
  const [slug, setSlug] = useState(initialSlug);
  const [titleTh, setTitleTh] = useState(initialPage?.title.th ?? "");
  const [titleEn, setTitleEn] = useState(initialPage?.title.en ?? "");
  const [metaTh, setMetaTh] = useState(initialPage?.metaDescription?.th ?? "");
  const [metaEn, setMetaEn] = useState(initialPage?.metaDescription?.en ?? "");
  const [layoutJson, setLayoutJson] = useState(() =>
    formatLayout(initialPage?.layoutNodes),
  );
  const [blocks, setBlocks] = useState<DynamicBlock[]>(
    initialPage?.contentBlocks ?? [],
  );
  const [isPublished, setIsPublished] = useState(
    initialPage?.isPublished ?? true,
  );
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<{
    kind: "saved" | "error";
    message: string;
  } | null>(null);

  const layoutValid = parseLayout(layoutJson) !== null;

  const updateBlock = (
    index: number,
    patch: Partial<DynamicBlock>,
  ) => {
    setBlocks((current) =>
      current.map((block, i) => (i === index ? { ...block, ...patch } : block)),
    );
  };

  const addBlock = () => {
    setBlocks((current) => [
      ...current,
      {
        id: `blk-${Date.now()}`,
        type: "text",
        title: { th: "", en: "" },
        content: { th: "", en: "" },
        orderIndex: current.length,
      },
    ]);
  };

  const removeBlock = (index: number) => {
    setBlocks((current) =>
      current
        .filter((_, i) => i !== index)
        .map((block, i) => ({ ...block, orderIndex: i })),
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setResult(null);

    const layoutNodes = parseLayout(layoutJson);
    if (!layoutNodes) {
      setResult({ kind: "error", message: t.layoutInvalid });
      setSaving(false);
      return;
    }

    const title: LocalizedText = { th: titleTh.trim(), en: titleEn.trim() };
    const metaDescription: LocalizedText | null =
      metaTh.trim() || metaEn.trim()
        ? { th: metaTh.trim(), en: metaEn.trim() }
        : null;

    const response = await saveDynamicPage({
      slug,
      previousSlug: initialSlug || undefined,
      title,
      metaDescription,
      layoutNodes,
      contentBlocks: blocks,
      isPublished,
    });

    setSaving(false);
    if (response.ok) {
      setResult({ kind: "saved", message: t.savedLabel });
    } else {
      setResult({ kind: "error", message: response.error });
    }
  };

  const blockTypeLabels: Record<DynamicBlock["type"], string> = {
    text: "Text",
    accordion: "Accordion",
    file_list: "File list",
    embed_url: "Embed URL",
    gallery: "Gallery",
    custom_html: "Custom HTML",
  };

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-2">
      {/* Left column — editable fields */}
      <div className="space-y-6">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="font-heading text-lg font-bold text-foreground">
            {t.titleLabel}
          </h2>
          <div className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="dyn-title-th">{t.thLabel}</Label>
                <Input
                  id="dyn-title-th"
                  value={titleTh}
                  onChange={(event) => setTitleTh(event.target.value)}
                  placeholder="เกี่ยวกับองค์กร"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dyn-title-en">{t.enLabel}</Label>
                <Input
                  id="dyn-title-en"
                  value={titleEn}
                  onChange={(event) => setTitleEn(event.target.value)}
                  placeholder="About the organization"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="dyn-meta-th">{t.metaLabel} (TH)</Label>
                <Textarea
                  id="dyn-meta-th"
                  value={metaTh}
                  onChange={(event) => setMetaTh(event.target.value)}
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dyn-meta-en">{t.metaLabel} (EN)</Label>
                <Textarea
                  id="dyn-meta-en"
                  value={metaEn}
                  onChange={(event) => setMetaEn(event.target.value)}
                  rows={2}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dyn-slug">{t.slugLabel}</Label>
              <Input
                id="dyn-slug"
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                placeholder="about"
              />
              <p className="text-xs text-muted-foreground">{t.slugHint}</p>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {t.publishedLabel}
                </p>
                <p className="text-xs text-muted-foreground">
                  {isPublished ? t.publishedYes : t.publishedNo}
                </p>
              </div>
              <Switch
                checked={isPublished}
                onCheckedChange={setIsPublished}
                aria-label={t.publishedLabel}
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="font-heading text-lg font-bold text-foreground">
            {t.layoutLabel}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">{t.layoutHint}</p>
          <Textarea
            aria-label={t.layoutLabel}
            value={layoutJson}
            onChange={(event) => setLayoutJson(event.target.value)}
            rows={16}
            className={`mt-3 font-mono text-xs ${layoutValid ? "" : "border-destructive"}`}
          />
          {!layoutValid && (
            <p className="mt-1 text-xs text-destructive">{t.layoutInvalid}</p>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-foreground">
              {t.blocksLabel}
            </h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addBlock}
            >
              <Plus data-icon="inline-start" aria-hidden />
              {t.blockAdd}
            </Button>
          </div>
          <div className="mt-4 space-y-4">
            {blocks.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t.listEmpty}</p>
            ) : (
              blocks.map((block, index) => (
                <div
                  key={block.id}
                  className="space-y-3 rounded-xl border border-border bg-muted/30 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      #{index + 1}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8 text-muted-foreground hover:text-destructive"
                      aria-label={t.blockRemove}
                      onClick={() => removeBlock(index)}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </Button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs">{t.blockType}</Label>
                      <Select
                        value={block.type}
                        onValueChange={(value) =>
                          updateBlock(index, {
                            type: value as DynamicBlock["type"],
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {BLOCK_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>
                              {blockTypeLabels[type]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">{t.blockUrl}</Label>
                      <Input
                        value={block.url ?? ""}
                        onChange={(event) =>
                          updateBlock(index, { url: event.target.value })
                        }
                        placeholder="https://…"
                      />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs">{t.blockTitle} (TH)</Label>
                      <Input
                        value={block.title?.th ?? ""}
                        onChange={(event) =>
                          updateBlock(index, {
                            title: {
                              th: event.target.value,
                              en: block.title?.en ?? "",
                            },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">{t.blockTitle} (EN)</Label>
                      <Input
                        value={block.title?.en ?? ""}
                        onChange={(event) =>
                          updateBlock(index, {
                            title: {
                              th: block.title?.th ?? "",
                              en: event.target.value,
                            },
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">{t.blockContent}</Label>
                    <Textarea
                      value={block.content?.th ?? ""}
                      onChange={(event) =>
                        updateBlock(index, {
                          content: {
                            th: event.target.value,
                            en: block.content?.en ?? "",
                          },
                        })
                      }
                      rows={2}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {result && (
          <p
            className={
              result.kind === "saved"
                ? "text-sm font-medium text-emerald-600 dark:text-emerald-400"
                : "text-sm font-medium text-destructive"
            }
          >
            {result.message}
          </p>
        )}

        <Button
          type="button"
          size="lg"
          className="w-full sm:w-auto"
          disabled={saving}
          onClick={handleSave}
        >
          {saving ? t.savingLabel : t.saveLabel}
        </Button>
      </div>

      {/* Right column — live preview */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm lg:sticky lg:top-24 lg:self-start">
        <div className="flex items-center gap-2">
          <Eye className="size-4 text-muted-foreground" aria-hidden />
          <h2 className="font-heading text-lg font-bold text-foreground">
            {t.previewLabel}
          </h2>
        </div>
        <div className="mt-4 overflow-hidden rounded-xl border border-border bg-background">
          {layoutValid ? (
            <div className="p-4">
              <PageRenderer serializedState={layoutJson} />
            </div>
          ) : (
            <p className="p-4 text-sm text-muted-foreground">
              {t.layoutInvalid}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
