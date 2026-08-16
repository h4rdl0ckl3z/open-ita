/**
 * OpenITA — Org chart external store (client).
 *
 * A tiny external-data store feeding `OrgChartCanvas` through
 * `useSyncExternalStore` — the same pattern the draft-preview routes use to
 * keep data fetching out of effects (the repo's eslint
 * `react-hooks/set-state-in-effect` rule rejects fetch-then-setState in an
 * effect body). The server document lives here, mutations update it
 * optimistically and persist through the CRUD API, and subscribers re-render
 * via `emit()`. The module is client-only: the server snapshot is the
 * initial `loading: true` document, so nothing fetches during SSR.
 */
import {
  applyEdgeChanges,
  applyNodeChanges,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
} from "@xyflow/react";
import { useSyncExternalStore } from "react";

import type { LocalizedText } from "@/types/open-ita";

/** Node payload served by GET /api/org-chart (matches the API interface). */
export interface OrgChartNodeData {
  name: LocalizedText;
  role: LocalizedText;
  parentId: number | null;
  sortOrder: number;
  imageUrl: string | null;
  [key: string]: unknown;
}

export type OrgChartNode = Node<OrgChartNodeData, "orgNode">;

export interface OrgChartDoc {
  nodes: OrgChartNode[];
  edges: Edge[];
  loading: boolean;
  error: string | null;
}

/** Server document + local working copy. */
let doc: OrgChartDoc = { nodes: [], edges: [], loading: true, error: null };

/**
 * How long a fetched document stays fresh. Embedding pages (the public
 * /org-chart page, the /ita/o1 canvas) mount the store on every navigation;
 * within the TTL the cached tree is reused instead of re-fetching the API
 * on each page open. Edits always call `refreshOrgChart()` explicitly, so
 * admin changes appear immediately regardless of the TTL.
 */
const CACHE_TTL_MS = 30_000;

/** Epoch ms of the last successful fetch (0 = never loaded). */
let lastLoadedAt = 0;

const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

function toNode(payload: {
  id: string;
  position: { x: number; y: number };
  data: OrgChartNodeData;
}): OrgChartNode {
  return {
    id: payload.id,
    type: "orgNode",
    position: payload.position,
    data: payload.data,
  };
}

/**
 * Build the React Flow edges from the node tree — one edge per child →
 * parent (`parentId`). This is the canvas's `initialEdges` source: edges are
 * always derived from node data (same rule the API applies), so the client
 * never depends on a server-side edge list and edges can't drift from the
 * tree after a re-parent, renumber or delete.
 */
function buildEdgesFromNodes(nodes: OrgChartNode[]): Edge[] {
  return nodes
    .filter((n) => n.data.parentId != null)
    .map((n) => ({
      id: `e-${n.data.parentId}-${n.id}`,
      source: String(n.data.parentId),
      target: n.id,
    }));
}

/** Fetch the tree from the API and replace the document (edges derived). */
export async function refreshOrgChart(): Promise<void> {
  try {
    const res = await fetch("/api/org-chart", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as {
      nodes: Array<{
        id: string;
        position: { x: number; y: number };
        data: OrgChartNodeData;
      }>;
    };
    const nodes = data.nodes.map(toNode);
    doc = {
      nodes,
      edges: buildEdgesFromNodes(nodes),
      loading: false,
      error: null,
    };
    lastLoadedAt = Date.now();
  } catch (err) {
    doc = {
      ...doc,
      loading: false,
      error: (err as Error).message || "Failed to load org chart",
    };
  } finally {
    emit();
  }
}

/**
 * Subscribe — the first subscriber kicks off the initial fetch (no effect
 * in the component). Every 0→1 subscriber transition (a fresh component
 * mount, e.g. after navigating between pages) reuses a document loaded
 * within `CACHE_TTL_MS` and only re-fetches when it has expired — so the
 * embedded canvases (public /org-chart, /ita/o1) don't query the API on
 * every page open, while stale trees still self-heal. Mutations refresh
 * explicitly, so edits never wait for the TTL.
 */
let subscriberCount = 0;

export function subscribeOrgChart(listener: () => void): () => void {
  listeners.add(listener);
  if (subscriberCount === 0) {
    const fresh =
      doc.nodes.length > 0 && Date.now() - lastLoadedAt <= CACHE_TTL_MS;
    if (!fresh) void refreshOrgChart();
  }
  subscriberCount += 1;
  return () => {
    listeners.delete(listener);
    subscriberCount -= 1;
  };
}

export function getOrgChartDoc(): OrgChartDoc {
  return doc;
}

export function useOrgChartDoc(): OrgChartDoc {
  return useSyncExternalStore(
    subscribeOrgChart,
    getOrgChartDoc,
    getOrgChartDoc,
  );
}

/** Surface a mutation error to every subscriber (cleared on next sync). */
export function setOrgChartError(message: string): void {
  doc = { ...doc, error: message };
  emit();
}

/** Apply React Flow changes (drag, selection, …) to the working copy. */
export function applyOrgChartNodeChanges(changes: NodeChange[]): void {
  doc = {
    ...doc,
    nodes: applyNodeChanges(changes, doc.nodes) as OrgChartNode[],
  };
  emit();
}

export function applyOrgChartEdgeChanges(changes: EdgeChange[]): void {
  doc = { ...doc, edges: applyEdgeChanges(changes, doc.edges) };
  emit();
}

/** Optimistically persist a dragged node's position (PATCH on the API). */
export function updateOrgChartNodePosition(
  id: string,
  position: { x: number; y: number },
): void {
  doc = {
    ...doc,
    nodes: doc.nodes.map((n) => (n.id === id ? { ...n, position } : n)),
  };
  emit();
  void fetch(`/api/org-chart/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ position }),
  })
    .then((res) => {
      if (!res.ok) void refreshOrgChart();
    })
    .catch(() => void refreshOrgChart());
}

/**
 * Re-parent a node (drag a connection) — at most one parent per node.
 * `sourceId` is the new parent, `targetId` the node being moved.
 */
export async function reparentOrgChartNode(
  targetId: string,
  sourceId: string,
): Promise<void> {
  const parent = Number(sourceId);
  const nodes = doc.nodes.map((n) =>
    n.id === targetId ? { ...n, data: { ...n.data, parentId: parent } } : n,
  );
  // Re-derive the whole edge list from the updated tree so the moved node's
  // old edge disappears and the new parent edge appears in one consistent
  // snapshot (React Flow receives the controlled `edges` on the next render).
  doc = { ...doc, nodes, edges: buildEdgesFromNodes(nodes) };
  emit();

  const res = await fetch(`/api/org-chart/${targetId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ parentId: parent }),
  });
  if (!res.ok) await refreshOrgChart();
}
