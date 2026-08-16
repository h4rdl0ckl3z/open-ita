import { eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";

import { renumberSiblingOrder } from "../route";
import { getDb } from "@/db";
import { orgChartNodes } from "@/db/schema";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";
import { logAuditEvent } from "@/lib/audit";
import type { LocalizedText } from "@/types/open-ita";

export const runtime = "nodejs";

function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/**
 * `PATCH /api/org-chart/[id]` — admin-only: update a node. Body accepts any
 * subset of `{ name, role, parentId, position, imageUrl }`. Passing
 * `parentId` moves the node (and its whole subtree) under a new parent —
 * this is how React Flow's drag-a-handle re-parenting persists. Moving or
 * dragging a node renumbers the affected sibling group(s) by `position_x`
 * (left-to-right), which is how drag-to-reorder persists.
 *
 * Guard: a node cannot become its own ancestor (would corrupt the tree).
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user || !isAdminRole(session.user.role)) {
      return NextResponse.json(
        { error: "Unauthorized — admin session required" },
        { status: 403 },
      );
    }

    const { id: rawId } = await params;
    const id = parseId(rawId);
    if (id === null) {
      return NextResponse.json({ error: "Invalid node id" }, { status: 400 });
    }

    const body = (await request.json()) as {
      name?: LocalizedText;
      role?: LocalizedText;
      parentId?: number | null;
      position?: { x: number; y: number };
      imageUrl?: string | null;
    };

    const db = getDb();
    const [existing] = await db
      .select()
      .from(orgChartNodes)
      .where(eq(orgChartNodes.id, id))
      .limit(1);
    if (!existing) {
      return NextResponse.json({ error: "Node not found" }, { status: 404 });
    }

    if (body.parentId !== undefined && body.parentId !== null) {
      // Reject if the new parent is the node itself or one of its descendants.
      let cursor: number | null = body.parentId;
      while (cursor !== null) {
        if (cursor === id) {
          return NextResponse.json(
            { error: "A node cannot be moved under itself or its own child" },
            { status: 400 },
          );
        }
        const [ancestor] = await db
          .select({ parentId: orgChartNodes.parentId })
          .from(orgChartNodes)
          .where(eq(orgChartNodes.id, cursor))
          .limit(1);
        cursor = ancestor?.parentId ?? null;
      }
    }

    const parentChanged =
      body.parentId !== undefined && body.parentId !== existing.parentId;
    const positionChanged =
      body.position?.x !== undefined || body.position?.y !== undefined;

    const [updated] = await db
      .update(orgChartNodes)
      .set({
        name: body.name ?? existing.name,
        role: body.role ?? existing.role,
        parentId:
          body.parentId === undefined ? existing.parentId : body.parentId,
        positionX:
          body.position?.x !== undefined
            ? body.position.x
            : existing.positionX,
        positionY:
          body.position?.y !== undefined
            ? body.position.y
            : existing.positionY,
        imageUrl:
          body.imageUrl === undefined ? existing.imageUrl : body.imageUrl,
      })
      .where(eq(orgChartNodes.id, id))
      .returning();

    // Drag-to-reorder: any position move renumbers the sibling group by x;
    // a parent change renumbers both the old and the new group.
    if (parentChanged) {
      await renumberSiblingOrder(db, existing.parentId);
      await renumberSiblingOrder(db, updated.parentId);
    } else if (positionChanged) {
      await renumberSiblingOrder(db, updated.parentId);
    }

    await logAuditEvent({
      module: "ORG_CHART",
      action: "UPDATE",
      entityId: String(id),
      actorUserId: session.user.id,
      oldValues: {
        name: existing.name,
        role: existing.role,
        parentId: existing.parentId,
        position: { x: existing.positionX, y: existing.positionY },
      },
      newValues: {
        name: updated.name,
        role: updated.role,
        parentId: updated.parentId,
        position: { x: updated.positionX, y: updated.positionY },
      },
    });

    return NextResponse.json({
      id: String(updated.id),
      position: { x: updated.positionX, y: updated.positionY },
      data: {
        name: updated.name,
        role: updated.role,
        parentId: updated.parentId,
        sortOrder: updated.sortOrder,
        imageUrl: updated.imageUrl,
      },
    });
  } catch (error) {
    console.error("PATCH org-chart failed:", error);
    return NextResponse.json(
      { error: "Failed to update node" },
      { status: 500 },
    );
  }
}

/**
 * `DELETE /api/org-chart/[id]` — admin-only: delete a node **and its whole
 * subtree**. There is no DB-level cascade on `parent_id` (same convention as
 * `sys_navigation`), so descendants are collected by walking the tree and
 * deleted bottom-up, then the node itself.
 */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user || !isAdminRole(session.user.role)) {
      return NextResponse.json(
        { error: "Unauthorized — admin session required" },
        { status: 403 },
      );
    }

    const { id: rawId } = await params;
    const id = parseId(rawId);
    if (id === null) {
      return NextResponse.json({ error: "Invalid node id" }, { status: 400 });
    }

    const db = getDb();
    const [existing] = await db
      .select()
      .from(orgChartNodes)
      .where(eq(orgChartNodes.id, id))
      .limit(1);
    if (!existing) {
      return NextResponse.json({ error: "Node not found" }, { status: 404 });
    }

    // Collect the whole subtree (children, grandchildren, …) so it can be
    // deleted bottom-up — prevents FK-less orphans from parent deletion.
    const idsToDelete = new Set<number>([id]);
    let frontier = [id];
    while (frontier.length > 0) {
      const children = await db
        .select({ id: orgChartNodes.id })
        .from(orgChartNodes)
        .where(inArray(orgChartNodes.parentId, frontier));
      frontier = children
        .map((child) => child.id)
        .filter((childId) => !idsToDelete.has(childId));
      frontier.forEach((childId) => idsToDelete.add(childId));
    }

    // Delete deepest first: reverse insertion order of discovery.
    await db
      .delete(orgChartNodes)
      .where(inArray(orgChartNodes.id, [...idsToDelete]));

    // No gaps in the surviving siblings' sort order.
    await renumberSiblingOrder(db, existing.parentId);

    await logAuditEvent({
      module: "ORG_CHART",
      action: "DELETE",
      entityId: String(id),
      actorUserId: session.user.id,
      oldValues: {
        name: existing.name,
        role: existing.role,
        parentId: existing.parentId,
      },
    });

    return NextResponse.json({ ok: true, id: String(id) });
  } catch (error) {
    console.error("DELETE org-chart failed:", error);
    return NextResponse.json(
      { error: "Failed to delete node" },
      { status: 500 },
    );
  }
}
