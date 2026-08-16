"use client";

import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
  type Connection,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getLocalizedText } from "@/lib/i18n-utils";
import {
  applyOrgChartEdgeChanges,
  applyOrgChartNodeChanges,
  refreshOrgChart,
  reparentOrgChartNode,
  setOrgChartError,
  updateOrgChartNodePosition,
  useOrgChartDoc,
  type OrgChartNode,
} from "@/lib/org-chart-store";
import type { LocalizedText } from "@/types/open-ita";

/** Form state for creating/editing a node (bilingual + optional photo). */
interface NodeFormState {
  nameTh: string;
  nameEn: string;
  roleTh: string;
  roleEn: string;
  imageUrl: string;
}

const EMPTY_FORM: NodeFormState = {
  nameTh: "",
  nameEn: "",
  roleTh: "",
  roleEn: "",
  imageUrl: "",
};

/**
 * Upload a node photo through the existing admin cover pipeline (sharp →
 * 1200×800 webp, served at `/api/covers/<slug>-1200.webp`). Returns the
 * public URL to store on the node.
 */
async function uploadNodeImage(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  body.append("slug", `org-node-${crypto.randomUUID()}`);
  const res = await fetch("/api/covers", { method: "POST", body });
  const data = (await res.json().catch(() => null)) as { url?: string } | null;
  if (!res.ok || !data?.url) {
    throw new Error(data?.url ? "upload failed" : "upload failed");
  }
  return data.url;
}

/**
 * Org chart canvas — React Flow (`@xyflow/react`).
 *
 * Editable mode (`/admin/org-chart`): drag nodes to arrange them, drag the
 * bottom handle of a node onto another node to re-parent it (persisted as
 * `parent_id`), and use the toolbar to add/edit/delete nodes. The public
 * mode (`/org-chart`) is a read-only render of the same document.
 *
 * The document lives in the external store (`src/lib/org-chart-store.ts`)
 * fed through `useSyncExternalStore` — the repo pattern for fetching data
 * without `setState` in an effect. Mutations hit the CRUD API; the store
 * resyncs from the server after structural changes so client and DB never
 * drift.
 */
export function OrgChartCanvas({
  dict,
  lang,
  editable = false,
}: {
  dict: Dictionary;
  lang: "th" | "en";
  editable?: boolean;
}) {
  // Site scope carries the strings both modes need (loading/empty/error);
  // the admin scope carries the CRUD toolbar + form strings (editable only).
  const t = dict.orgChart;
  const a = dict.admin.orgChart;

  const { nodes, edges, loading, error } = useOrgChartDoc();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<NodeFormState | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingParentId, setPendingParentId] = useState<number | null>(null);
  const [isRootForm, setIsRootForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedId) ?? null,
    [nodes, selectedId],
  );

  // ── mutations ────────────────────────────────────────────────────────────

  const handleNodeDragStop = useCallback(
    (_: unknown, node: OrgChartNode) => {
      updateOrgChartNodePosition(node.id, {
        x: node.position.x,
        y: node.position.y,
      });
    },
    [],
  );

  const handleConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;
      void reparentOrgChartNode(connection.target, connection.source);
    },
    [],
  );

  const openCreate = useCallback((parentId: number | null) => {
    setEditingId(null);
    setPendingParentId(parentId);
    setIsRootForm(parentId === null);
    setForm(EMPTY_FORM);
  }, []);

  const openEdit = useCallback((node: OrgChartNode) => {
    setEditingId(node.id);
    setForm({
      nameTh: node.data.name.th ?? "",
      nameEn: node.data.name.en ?? "",
      roleTh: node.data.role.th ?? "",
      roleEn: node.data.role.en ?? "",
      imageUrl: node.data.imageUrl ?? "",
    });
  }, []);

  const closeForm = useCallback(() => {
    setForm(null);
    setEditingId(null);
    setOrgChartError("");
  }, []);

  const submitForm = useCallback(async () => {
    if (!form) return;
    if (!form.nameTh.trim()) {
      setOrgChartError(a.nodeNameRequired);
      return;
    }
    setSaving(true);
    try {
      const name: LocalizedText = {
        th: form.nameTh.trim(),
        en: form.nameEn.trim() || form.nameTh.trim(),
      };
      const role: LocalizedText = {
        th: form.roleTh.trim(),
        en: form.roleEn.trim() || form.roleTh.trim(),
      };

      const imageUrl = form.imageUrl.trim() || null;

      if (editingId !== null) {
        const res = await fetch(`/api/org-chart/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, role, imageUrl }),
        });
        if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`);
      } else {
        const res = await fetch("/api/org-chart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, role, parentId: pendingParentId, imageUrl }),
        });
        if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`);
      }
      closeForm();
      await refreshOrgChart();
    } catch (err) {
      setOrgChartError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }, [form, editingId, pendingParentId, closeForm, a.nodeNameRequired]);

  const deleteNode = useCallback(
    async (node: OrgChartNode) => {
      if (!window.confirm(a.deleteConfirm)) return;
      try {
        const res = await fetch(`/api/org-chart/${node.id}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`);
        await refreshOrgChart();
        setSelectedId(null);
      } catch (err) {
        setOrgChartError((err as Error).message);
      }
    },
    [a.deleteConfirm],
  );

  // ── custom node ──────────────────────────────────────────────────────────

  const OrgNodeComponent = useCallback(
    function OrgNodeComponent({
      id,
      data,
      selected,
    }: NodeProps<OrgChartNode>) {
      // Sibling index (1-based, left-to-right by canvas x) — recomputed live
      // from positions so the badge reflects the drag before the server
      // round-trip renumbers sort_order.
      const siblingOrder = useMemo(() => {
        const siblings = nodes
          .filter((n) => n.data.parentId === data.parentId)
          .sort((x, y) => x.position.x - y.position.x || Number(x.id) - Number(y.id));
        return siblings.findIndex((n) => n.id === id) + 1;
      }, [nodes, data.parentId, id]);
      const totalSiblings = useMemo(
        () => nodes.filter((n) => n.data.parentId === data.parentId).length,
        [nodes, data.parentId],
      );

      return (
        <div
          className={`w-48 rounded-xl border bg-card p-3 shadow-sm transition-shadow ${
            selected
              ? "border-primary ring-2 ring-primary/20"
              : "border-border hover:shadow-md"
          }`}
        >
          {/* Handles are ALWAYS rendered — React Flow needs them to anchor the
              edges, so the read-only page (no edit affordances) still draws
              the tree connections. In read-only mode they are non-interactive
              and visually hidden (opacity-0 keeps them in the layout). */}
          <Handle
            type="target"
            position={Position.Top}
            isConnectable={editable}
            className={`!size-2.5 !border-primary !bg-primary ${
              !editable ? "!opacity-0 !pointer-events-none" : ""
            }`}
          />
          <Handle
            type="source"
            position={Position.Bottom}
            isConnectable={editable}
            className={`!size-2.5 !border-primary !bg-primary ${
              !editable ? "!opacity-0 !pointer-events-none" : ""
            }`}
          />

          {data.imageUrl ? (
            <img
              src={data.imageUrl}
              alt={getLocalizedText(data.name, lang)}
              loading="lazy"
              className="mx-auto size-16 rounded-full border border-border object-cover shadow-sm"
            />
          ) : (
            <div className="mx-auto flex size-16 items-center justify-center rounded-full border border-border bg-muted/60 font-heading text-sm font-bold text-muted-foreground">
              {(getLocalizedText(data.name, lang) || "?").slice(0, 1)}
            </div>
          )}

          <p className="mt-2 font-heading text-sm font-bold text-foreground leading-snug">
            {getLocalizedText(data.name, lang)}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {getLocalizedText(data.role, lang)}
          </p>
          {editable && (
            <div className="mt-2 flex items-center justify-between gap-1 border-t border-border pt-2">
              <span
                className="inline-flex items-center gap-1 rounded-full bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                title={`${a.orderLabel}: ${siblingOrder}/${totalSiblings}`}
              >
                {a.orderLabel} {siblingOrder}/{totalSiblings}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label={a.editLabel}
                  className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  onClick={() => {
                    const node = nodes.find((n) => n.id === id);
                    if (node) openEdit(node);
                  }}
                >
                  <Pencil className="size-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label={a.deleteLabel}
                  className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => {
                    const node = nodes.find((n) => n.id === id);
                    if (node) void deleteNode(node);
                  }}
                >
                  <Trash2 className="size-3.5" aria-hidden />
                </button>
              </div>
            </div>
          )}
        </div>
      );
    },
    [
      editable,
      lang,
      nodes,
      openEdit,
      deleteNode,
      a.editLabel,
      a.deleteLabel,
      a.orderLabel,
    ],
  );

  const nodeTypes = useMemo(
    () => ({ orgNode: OrgNodeComponent }),
    [OrgNodeComponent],
  );

  // ── render ───────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
        >
          {error}
        </p>
      )}

      {editable && (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => openCreate(null)}
          >
            <Plus className="mr-1.5 size-4" aria-hidden />
            {a.addRoot}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={selectedId === null || !selectedNode}
            onClick={() => openCreate(selectedNode ? Number(selectedId) : null)}
            title={selectedId === null ? a.noSelection : undefined}
          >
            <Plus className="mr-1.5 size-4" aria-hidden />
            {a.addChild}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!selectedNode}
            onClick={() => selectedNode && openEdit(selectedNode)}
          >
            <Pencil className="mr-1.5 size-4" aria-hidden />
            {a.editLabel}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-destructive hover:text-destructive"
            disabled={!selectedNode}
            onClick={() => selectedNode && void deleteNode(selectedNode)}
          >
            <Trash2 className="mr-1.5 size-4" aria-hidden />
            {a.deleteLabel}
          </Button>
          <p className="text-xs text-muted-foreground">
            {selectedId !== null ? a.selectedHint : a.noSelection}
          </p>
        </div>
      )}

      <div className="h-[560px] overflow-hidden rounded-2xl border border-border bg-card/40">
        {loading ? (
          <div className="flex h-full items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden />
            {t.loading}
          </div>
        ) : nodes.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            {editable ? a.empty : t.empty}
          </div>
        ) : (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={applyOrgChartNodeChanges}
            onEdgesChange={applyOrgChartEdgeChanges}
            onNodeClick={(_, node) => setSelectedId(node.id)}
            onPaneClick={() => setSelectedId(null)}
            onNodeDragStop={editable ? handleNodeDragStop : undefined}
            onConnect={editable ? handleConnect : undefined}
            nodeTypes={nodeTypes}
            nodesDraggable={editable}
            nodesConnectable={editable}
            // Public (read-only) mode: flowing dashes along every edge make
            // the parent → child direction easier to scan; the editable
            // canvas keeps edges static so drag/connect stays precise.
            defaultEdgeOptions={{ animated: !editable }}
            elementsSelectable
            fitView
            proOptions={{ hideAttribution: true }}
            className="bg-transparent"
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={20}
              size={1}
              className="text-border/60"
            />
            <Controls className="!border-border !bg-card !shadow-sm" />
            {editable && <MiniMap className="!bg-card" pannable zoomable />}
          </ReactFlow>
        )}
      </div>

      {editable && (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="inline-block size-2 rounded-full bg-primary" aria-hidden />
          {a.connectHint}
        </p>
      )}

      {/* Node create/edit dialog */}
      {form && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={
            editingId !== null ? a.editLabel : isRootForm ? a.addRoot : a.addChild
          }
          onClick={closeForm}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-heading text-base font-bold text-foreground">
                {editingId !== null
                  ? a.editLabel
                  : isRootForm
                    ? a.addRoot
                    : a.addChild}
              </h3>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 text-muted-foreground"
                onClick={closeForm}
                aria-label={a.cancelLabel}
              >
                <X className="size-4" aria-hidden />
              </Button>
            </div>

            <div className="grid gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="oc-name-th">{a.nameThLabel}</Label>
                <Input
                  id="oc-name-th"
                  value={form.nameTh}
                  onChange={(e) => setForm({ ...form, nameTh: e.target.value })}
                  autoFocus
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="oc-name-en">{a.nameEnLabel}</Label>
                <Input
                  id="oc-name-en"
                  value={form.nameEn}
                  onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="oc-role-th">{a.roleThLabel}</Label>
                <Input
                  id="oc-role-th"
                  value={form.roleTh}
                  onChange={(e) => setForm({ ...form, roleTh: e.target.value })}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="oc-role-en">{a.roleEnLabel}</Label>
                <Input
                  id="oc-role-en"
                  value={form.roleEn}
                  onChange={(e) => setForm({ ...form, roleEn: e.target.value })}
                />
              </div>

              {/* Node photo — upload through /api/covers or paste a URL. */}
              <div className="grid gap-2 rounded-xl border border-border bg-muted/20 p-3">
                <Label className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {a.imageLabel}
                </Label>
                <div className="flex items-center gap-3">
                  {form.imageUrl ? (
                    <img
                      src={form.imageUrl}
                      alt=""
                      className="size-14 shrink-0 rounded-full border border-border object-cover"
                    />
                  ) : (
                    <div className="flex size-14 shrink-0 items-center justify-center rounded-full border border-dashed border-border bg-card text-muted-foreground">
                      <ImagePlus className="size-5" aria-hidden />
                    </div>
                  )}
                  <div className="flex flex-col gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="mr-1.5 size-3.5 animate-spin" aria-hidden />
                          {a.imageUploading}
                        </>
                      ) : (
                        <>
                          <ImagePlus className="mr-1.5 size-3.5" aria-hidden />
                          {a.imageUploadLabel}
                        </>
                      )}
                    </Button>
                    {form.imageUrl && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-muted-foreground hover:text-destructive"
                        onClick={() => setForm({ ...form, imageUrl: "" })}
                      >
                        {a.imageClearLabel}
                      </Button>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      void (async () => {
                        setUploading(true);
                        setOrgChartError("");
                        try {
                          const url = await uploadNodeImage(file);
                          setForm((current) =>
                            current ? { ...current, imageUrl: url } : current,
                          );
                        } catch {
                          setOrgChartError(a.imageUploadError);
                        } finally {
                          setUploading(false);
                        }
                      })();
                    }}
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="oc-image-url" className="text-xs text-muted-foreground">
                    {a.imageUrlLabel}
                  </Label>
                  <Input
                    id="oc-image-url"
                    value={form.imageUrl}
                    placeholder={a.imageUrlPlaceholder}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={closeForm}>
                {a.cancelLabel}
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={saving}
                onClick={() => void submitForm()}
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden />
                    {a.savingLabel}
                  </>
                ) : (
                  <>
                    <Save className="mr-1.5 size-4" aria-hidden />
                    {a.saveLabel}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Local Dictionary type — resolved via the prop to avoid a heavy import cycle.
import type { Dictionary } from "@/i18n/request";
