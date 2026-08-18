/**
 * OpenITA — Chat SSE proxy endpoint.
 *
 * Proxies the real-time SSE stream from the e-Chat microservice. Clients
 * (ChatWidget, ChatDashboard) connect to `/api/chat/events?sessionId=<id>`
 * or `?visitorId=<uuid>` exactly as before — the route transparently
 * forwards the request to the chat-service's `/api/v1/chat/events` endpoint
 * and streams the response back.
 *
 * When the chat-service is unavailable (demo mode / local dev without
 * Docker), a graceful fallback emits a connection error event so the UI
 * shows a "disconnected" state instead of hanging.
 *
 * Previously this route used in-memory listener maps and a direct DB
 * connection; now the chat-service owns both the database and the SSE
 * broadcast. This keeps the portal stateless and avoids double-writes.
 */
import type { NextRequest } from "next/server";

export const runtime = "nodejs";

const CHAT_SERVICE_URL =
  process.env.CHAT_SERVICE_URL || "http://localhost:4005";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const sessionId = searchParams.get("sessionId");
  const visitorId = searchParams.get("visitorId");

  if (!sessionId && !visitorId) {
    return Response.json(
      { error: "sessionId or visitorId required" },
      { status: 400 },
    );
  }

  // Build upstream URL, forwarding only the accepted query params
  const upstream = new URL(`${CHAT_SERVICE_URL}/api/v1/chat/events`);
  if (sessionId) upstream.searchParams.set("sessionId", sessionId);
  if (visitorId) upstream.searchParams.set("visitorId", visitorId);

  try {
    const upstreamRes = await fetch(upstream.toString(), {
      headers: { Accept: "text/event-stream" },
      signal: AbortSignal.timeout(10_000),
    });

    // If the upstream didn't return an SSE stream, relay the error
    if (!upstreamRes.ok) {
      return new Response(upstreamRes.body, {
        status: upstreamRes.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Stream the SSE response back to the client unchanged
    return new Response(upstreamRes.body, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch {
    // Chat-service unreachable — emit a single error event so the client
    // knows the connection failed instead of hanging indefinitely.
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(
          encoder.encode(
            `event: error\ndata: ${JSON.stringify({ error: "Chat service unavailable" })}\n\n`,
          ),
        );
        controller.close();
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  }
}
