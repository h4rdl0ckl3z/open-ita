/**
 * OpenITA — e-Chat health check endpoint.
 *
 * Lightweight probe used by the health-check service (eservice-health.ts)
 * and the admin sidebar dots. The chat SSE endpoint requires query params
 * and has no DB table, so this endpoint simply verifies the process is alive
 * and the SSE handler module can be imported.
 */

import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Verify the chat broadcast module is importable (process is alive)
    const mod = await import("@/lib/chat-broadcast");
    if (typeof mod.broadcastChatMessage !== "function") {
      throw new Error("broadcastChatMessage not exported");
    }

    return NextResponse.json({ status: "healthy", service: "e-Chat" });
  } catch (err) {
    return NextResponse.json(
      {
        status: "degraded",
        service: "e-Chat",
        error: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 503 },
    );
  }
}
