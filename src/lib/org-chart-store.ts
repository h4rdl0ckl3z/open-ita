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

/** Fetch the tree from the API and replace the document. */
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
      edges: Edge[];
    };
    doc = {
      nodes: data.nodes.map(toNode),
      edges: data.edges,
      loading: false,
      error: null,
    };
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
 * in the component), and every 0→1 subscriber transition (a fresh component
 * mount, e.g. after navigating between pages) refreshes the tree so the
 * canvas never shows a stale document. Mutations refresh explicitly.
 */
let subscriberCount = 0;

export function subscribeOrgChart(listener: () => void): () => void {
  listeners.add(listener);
  if (subscriberCount === 0) {
    void refreshOrgChart();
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
  doc = {
    ...doc,
    edges: [
      ...doc.edges.filter((e) => e.target !== targetId),
      { id: `e-${sourceId}-${targetId}`, source: sourceId, target: targetId },
    ],
    nodes: doc.nodes.map((n) =>
      n.id === targetId ? { ...n, data: { ...n.data, parentId: parent } } : n,
    ),
  };
  emit();

  const res = await fetch(`/api/org-chart/${targetId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ parentId: parent }),
  });
  if (!res.ok) await refreshOrgChart();
}
