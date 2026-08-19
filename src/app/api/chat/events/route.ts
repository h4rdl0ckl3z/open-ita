/**
 * OpenITA — Chat SSE real-time streaming endpoint (built-in).
 *
 * Uses in-memory listener maps to broadcast messages to connected clients.
 * Clients connect to `/api/chat/events?sessionId=<id>` or `?visitorId=<uuid>`.
 *
 * Broadcast is triggered by chat-actions when a new message is inserted —
 * the actions module calls `broadcastChatMessage()` exported from here.
 *
 * In-memory listeners are per-process; sufficient for single-instance
 * deployments. For multi-instance scaling, switch to Redis Pub/Sub.
 */
import type { NextRequest } from "next/server";

export const runtime = "nodejs";

// ---------------------------------------------------------------------------
// In-memory listener maps
// ---------------------------------------------------------------------------

type Listener = (data: string) => void;

const sessionListeners = new Map<number, Set<Listener>>();
const visitorListeners = new Map<string, Set<Listener>>();

/**
 * Broadcast a new message to all connected SSE clients for a session.
 * Called by chat-actions after inserting a message into the database.
 */
export function broadcastChatMessage(params: {
  sessionId: number;
  message: {
    id: number;
    role: string;
    senderId: string | null;
    content: string;
    createdAt: Date;
  };
  visitorId?: string;
}) {
  const payload = `event: message\ndata: ${JSON.stringify(params.message)}\n\n`;
  const listeners = sessionListeners.get(params.sessionId);
  if (listeners) for (const send of listeners) send(payload);
  if (params.visitorId) {
    const vl = visitorListeners.get(params.visitorId);
    if (vl) for (const send of vl) send(payload);
  }
}

/**
 * Broadcast a session status change (close, assign, etc.).
 */
export function broadcastChatSessionChange(params: {
  sessionId: number;
  status: string;
  assignedAgentId?: string | null;
}) {
  const payload = `event: session\ndata: ${JSON.stringify(params)}\n\n`;
  const listeners = sessionListeners.get(params.sessionId);
  if (listeners) for (const send of listeners) send(payload);
}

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

      // Register listener
      if (sessionId) {
        if (!sessionListeners.has(sessionId))
          sessionListeners.set(sessionId, new Set());
        sessionListeners.get(sessionId)!.add(send);
      }
      if (visitorId) {
        if (!visitorListeners.has(visitorId))
          visitorListeners.set(visitorId, new Set());
        visitorListeners.get(visitorId)!.add(send);
      }

      // Heartbeat every 15s
      const heartbeat = setInterval(() => {
        send(`event: heartbeat\ndata: ${Date.now()}\n\n`);
      }, 15_000);

      // Cleanup on close
      request.signal.addEventListener("abort", () => {
        clearInterval(heartbeat);
        if (sessionId) {
          sessionListeners.get(sessionId)?.delete(send);
          if (sessionListeners.get(sessionId)?.size === 0)
            sessionListeners.delete(sessionId);
        }
        if (visitorId) {
          visitorListeners.get(visitorId)?.delete(send);
          if (visitorListeners.get(visitorId)?.size === 0)
            visitorListeners.delete(visitorId);
        }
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
