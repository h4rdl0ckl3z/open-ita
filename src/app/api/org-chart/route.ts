import { asc, eq, isNull, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

import { mockOrgChartNodes } from "@/data/mock-data";
import { getDb } from "@/db";
import { orgChartNodes } from "@/db/schema";
import { SITE_CONFIG } from "@/lib/config";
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
    imageUrl: string | null;
  };
}

/**
 * `GET /api/org-chart` — public read of the org chart as a React Flow node
 * document: `{ nodes }`. Edges are NOT included: each node carries its
 * `parentId`, and both the client canvas and any consumer derive the edges
 * from that tree (one edge per child → parent) — the same rule the API used
 * to apply. Moving a node's parent (drag a handle onto another node) is a
 * `parent_id` change, never a persisted edge.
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
        imageUrl: row.imageUrl,
      },
    }));

    // Empty table (fresh DB before `db:seed`) → demo dataset in demo mode.
    if (nodes.length === 0 && SITE_CONFIG.isDemoMode) {
      return NextResponse.json({ nodes: mockOrgChartNodes });
    }
    return NextResponse.json({ nodes });
  } catch (error) {
    // Unreachable DB (no server, or demo mode without DATABASE_URL) → the
    // bundled demo tree, so the public /org-chart canvas never error-blanks.
    if (SITE_CONFIG.isDemoMode) {
      console.warn("GET org-chart DB query failed — serving demo tree:", error);
      return NextResponse.json({ nodes: mockOrgChartNodes });
    }
    console.error("GET org-chart failed:", error);
    return NextResponse.json(
      { error: "Failed to load org chart" },
      { status: 500 },
    );
  }
}

/**
 * `POST /api/org-chart` — admin-only: create a node. Body:
 * `{ name, role, parentId?, position?, imageUrl? }` (position defaults to
 * the parent's position offset, or below the lowest node for a root). The
 * new node is returned and the parent's sibling order is renumbered.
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
      imageUrl?: string | null;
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
        imageUrl: body.imageUrl ?? null,
      })
      .returning();

    // Renumber the sibling group the new node joined (left-to-right by x).
    await renumberSiblingOrder(db, created.parentId);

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
          imageUrl: created.imageUrl,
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

/**
 * Renumber `sort_order` of a sibling group (all nodes under the same parent)
 * left-to-right by canvas `position_x` (ties broken by id) — this is how a
 * drag-to-reorder persists: the client only moves the node's position, the
 * API re-derives the sibling order. Idempotent and safe to call after any
 * position or parent change; a null parent targets the root group.
 */
export async function renumberSiblingOrder(
  db: ReturnType<typeof getDb>,
  parentId: number | null,
): Promise<void> {
  const siblings = await db
    .select({ id: orgChartNodes.id, positionX: orgChartNodes.positionX })
    .from(orgChartNodes)
    .where(
      parentId === null
        ? isNull(orgChartNodes.parentId)
        : eq(orgChartNodes.parentId, parentId),
    )
    .orderBy(asc(orgChartNodes.positionX), asc(orgChartNodes.id));

  for (const [index, sibling] of siblings.entries()) {
    await db
      .update(orgChartNodes)
      .set({ sortOrder: index })
      .where(eq(orgChartNodes.id, sibling.id));
  }
}
