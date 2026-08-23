/**
 * OpenITA — Chat SSE real-time streaming endpoint (built-in).
 *
 * Clients connect to `/api/chat/events?sessionId=<id>` or `?visitorId=<uuid>`.
 *
 * Broadcast is triggered by chat-actions when a new message is inserted —
 * the actions module calls broadcastChatMessage() from the shared broadcast layer.
 *
 * The listener maps live in src/lib/chat-broadcast.ts (singleton) so both
 * the SSE route and server actions share the same in-memory state.
 */
import type { NextRequest } from "next/server";
import {
  registerSessionListener,
  registerVisitorListener,
} from "@/lib/chat-broadcast";

export const runtime = "nodejs";

// ---------------------------------------------------------------------------
// GET handler — SSE stream
// ---------------------------------------------------------------------------

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const sessionIdParam = searchParams.get("sessionId");
  const visitorId = searchParams.get("visitorId");

  if (!sessionIdParam && !visitorId) {
    return Response.json(
      { error: "sessionId or visitorId required" },
      { status: 400 },
    );
  }

  const sessionId = sessionIdParam ? Number(sessionIdParam) : null;

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      const send = (data: string) => {
        try {
          controller.enqueue(encoder.encode(data));
        } catch {
          // Client disconnected
        }
      };

      // Initial connection event
      send(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);

      // Register listeners via shared module
      const cleanups: (() => void)[] = [];
      if (sessionId) {
        cleanups.push(registerSessionListener(sessionId, send));
      }
      if (visitorId) {
        cleanups.push(registerVisitorListener(visitorId, send));
      }

      // Heartbeat every 15s
      const heartbeat = setInterval(() => {
        send(`event: heartbeat\ndata: ${Date.now()}\n\n`);
      }, 15_000);

      // Cleanup on close
      request.signal.addEventListener("abort", () => {
        clearInterval(heartbeat);
        for (const cleanup of cleanups) cleanup();
        try {
          controller.close();
        } catch {
          // Already closed
        }
      });
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
