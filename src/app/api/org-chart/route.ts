import { asc, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

import { getDb } from "@/db";
import { orgChartNodes } from "@/db/schema";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";
import { logAuditEvent } from "@/lib/audit";
import type { LocalizedText } from "@/types/open-ita";

export const runtime = "nodejs";

/** React Flow node payload served by GET and consumed by the editors. */
export interface OrgChartApiNode {
  id: string;
  position: { x: number; y: number };
  data: {
    name: LocalizedText;
    role: LocalizedText;
    parentId: number | null;
    sortOrder: number;
  };
}

export interface OrgChartApiEdge {
  id: string;
  source: string;
  target: string;
}

/**
 * `GET /api/org-chart` — public read of the org chart as a React Flow
 * document: `{ nodes, edges }`. Edges are derived from `parent_id` (one edge
 * per child → parent), so the client never persists edges — moving a node's
 * parent (drag a handle onto another node) is a `parent_id` change.
 */
export async function GET() {
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(orgChartNodes)
      .orderBy(asc(orgChartNodes.sortOrder), asc(orgChartNodes.id));

    const nodes: OrgChartApiNode[] = rows.map((row) => ({
      id: String(row.id),
      position: { x: row.positionX, y: row.positionY },
      data: {
        name: row.name,
        role: row.role,
        parentId: row.parentId,
        sortOrder: row.sortOrder,
      },
    }));

    const edges: OrgChartApiEdge[] = rows
      .filter((row) => row.parentId !== null)
      .map((row) => ({
        id: `e-${row.parentId}-${row.id}`,
        source: String(row.parentId),
        target: String(row.id),
      }));

    return NextResponse.json({ nodes, edges });
  } catch (error) {
    console.error("GET org-chart failed:", error);
    return NextResponse.json(
      { error: "Failed to load org chart" },
      { status: 500 },
    );
  }
}

/**
 * `POST /api/org-chart` — admin-only: create a node. Body:
 * `{ name, role, parentId?, position? }` (position defaults to the parent's
 * position offset, or the origin for a root). The new node is returned.
 */
export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user || !isAdminRole(session.user.role)) {
      return NextResponse.json(
        { error: "Unauthorized — admin session required" },
        { status: 403 },
      );
    }

    const body = (await request.json()) as {
      name: LocalizedText;
      role: LocalizedText;
      parentId?: number | null;
      position?: { x: number; y: number };
    };

    if (!body.name?.th || !body.role?.th) {
      return NextResponse.json(
        { error: "name and role must include a Thai (th) translation" },
        { status: 400 },
      );
    }

    const db = getDb();

    // Default position: below the parent; a new root goes under the lowest
    // existing node so it never overlaps the current tree.
    let positionX = 0;
    let positionY = 0;
    if (body.parentId == null) {
      const [lowest] = await db
        .select({
          maxY: sql<number>`max(${orgChartNodes.positionY})`,
        })
        .from(orgChartNodes);
      positionY = (lowest?.maxY ?? 0) + 120;
    } else {
      const [parent] = await db
        .select({ positionX: orgChartNodes.positionX, positionY: orgChartNodes.positionY })
        .from(orgChartNodes)
        .where(eq(orgChartNodes.id, body.parentId!))
        .limit(1);
      if (parent) {
        positionX = parent.positionX;
        positionY = parent.positionY + 120;
      }
    }
    if (body.position) {
      positionX = body.position.x;
      positionY = body.position.y;
    }

    const [created] = await db
      .insert(orgChartNodes)
      .values({
        name: body.name,
        role: body.role,
        parentId: body.parentId ?? null,
        positionX,
        positionY,
        sortOrder: 0,
      })
      .returning();

    await logAuditEvent({
      module: "ORG_CHART",
      action: "CREATE",
      entityId: String(created.id),
      actorUserId: session.user.id,
      newValues: {
        name: created.name,
        role: created.role,
        parentId: created.parentId,
      },
    });

    return NextResponse.json(
      {
        id: String(created.id),
        position: { x: created.positionX, y: created.positionY },
        data: {
          name: created.name,
          role: created.role,
          parentId: created.parentId,
          sortOrder: created.sortOrder,
        },
      } satisfies OrgChartApiNode,
      { status: 201 },
    );
  } catch (error) {
    console.error("POST org-chart failed:", error);
    return NextResponse.json(
      { error: "Failed to create node" },
      { status: 500 },
    );
  }
}
