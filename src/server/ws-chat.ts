/**
 * OpenITA — WebSocket chat server.
 *
 * Runs alongside Next.js (or standalone) and provides bidirectional
 * real-time chat via ws://localhost:3001/chat/ws.
 *
 * Usage:
 *   npx tsx src/server/ws-chat.ts          # standalone
 *   node --import ./src/server/ws-chat.ts   # alongside next dev
 *
 * Falls back to SSE (/api/chat/events) when WebSocket is unavailable.
 */
import { WebSocketServer, WebSocket } from "ws";
import type { IncomingMessage } from "http";
import { createServer } from "http";

// ---------------------------------------------------------------------------
// In-memory broadcast layer (mirrors /api/chat/events/route.ts)
// ---------------------------------------------------------------------------

type WsListener = (data: string) => void;

const sessionListeners = new Map<number, Set<WsListener>>();
const visitorListeners = new Map<string, Set<WsListener>>();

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
  const payload = JSON.stringify({ type: "message", data: params.message });
  const listeners = sessionListeners.get(params.sessionId);
  if (listeners) for (const send of listeners) send(payload);
  if (params.visitorId) {
    const vl = visitorListeners.get(params.visitorId);
    if (vl) for (const send of vl) send(payload);
  }
}

export function broadcastChatSessionChange(params: {
  sessionId: number;
  status: string;
  assignedAgentId?: string | null;
}) {
  const payload = JSON.stringify({ type: "session", data: params });
  const listeners = sessionListeners.get(params.sessionId);
  if (listeners) for (const send of listeners) send(payload);
}

// ---------------------------------------------------------------------------
// WebSocket server
// ---------------------------------------------------------------------------

const WS_PORT = Number(process.env.WS_CHAT_PORT ?? 3001);

function parseQuery(url: string): URLSearchParams {
  const idx = url.indexOf("?");
  return new URLSearchParams(idx >= 0 ? url.slice(idx + 1) : "");
}

const server = createServer((req: IncomingMessage, res) => {
  // Health check
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, transport: "websocket" }));
    return;
  }

  // Broadcast endpoint — called by Next.js server actions to push messages
  // to WebSocket-connected clients (which live in a separate process).
  if (req.method === "POST" && req.url === "/broadcast") {
    let body = "";
    req.on("data", (chunk) => { body += chunk; });
    req.on("end", () => {
      try {
        const payload = JSON.parse(body);
        broadcastChatMessage({
          sessionId: payload.sessionId,
          message: payload.message,
          visitorId: payload.visitorId,
        });
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true }));
      } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "invalid payload" }));
      }
    });
    return;
  }

  // Broadcast session change endpoint
  if (req.method === "POST" && req.url === "/session-broadcast") {
    let body = "";
    req.on("data", (chunk) => { body += chunk; });
    req.on("end", () => {
      try {
        const payload = JSON.parse(body);
        broadcastChatSessionChange({
          sessionId: payload.sessionId,
          status: payload.status,
          assignedAgentId: payload.assignedAgentId,
        });
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true }));
      } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "invalid payload" }));
      }
    });
    return;
  }

  // Default: health check fallback
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ ok: true, transport: "websocket" }));
});

const wss = new WebSocketServer({ server, path: "/chat/ws" });

wss.on("connection", (ws: WebSocket, req: IncomingMessage) => {
  const params = parseQuery(req.url ?? "");
  const sessionIdParam = params.get("sessionId");
  const visitorId = params.get("visitorId");

  if (!sessionIdParam && !visitorId) {
    ws.close(4000, "sessionId or visitorId required");
    return;
  }

  const sessionId = sessionIdParam ? Number(sessionIdParam) : null;

  const send = (data: string) => {
    try {
      if (ws.readyState === WebSocket.OPEN) ws.send(data);
    } catch {
      // Client disconnected
    }
  };

  // Register listener
  if (sessionId) {
    if (!sessionListeners.has(sessionId)) sessionListeners.set(sessionId, new Set());
    sessionListeners.get(sessionId)!.add(send);
  }
  if (visitorId) {
    if (!visitorListeners.has(visitorId)) visitorListeners.set(visitorId, new Set());
    visitorListeners.get(visitorId)!.add(send);
  }

  // Send connected event
  send(JSON.stringify({ type: "connected", data: { ok: true } }));

  // Heartbeat every 15s
  const heartbeat = setInterval(() => {
    send(JSON.stringify({ type: "heartbeat", data: Date.now() }));
  }, 15_000);

  // Handle incoming messages from client (bidirectional)
  ws.on("message", (raw) => {
    try {
      const msg = JSON.parse(raw.toString());
      // Client can send ping or other commands
      if (msg.type === "ping") {
        send(JSON.stringify({ type: "pong", data: Date.now() }));
      }
    } catch {
      // malformed
    }
  });

  // Cleanup on close
  ws.on("close", () => {
    clearInterval(heartbeat);
    if (sessionId) {
      sessionListeners.get(sessionId)?.delete(send);
      if (sessionListeners.get(sessionId)?.size === 0) sessionListeners.delete(sessionId);
    }
    if (visitorId) {
      visitorListeners.get(visitorId)?.delete(send);
      if (visitorListeners.get(visitorId)?.size === 0) visitorListeners.delete(visitorId);
    }
  });
});

server.listen(WS_PORT, () => {
  console.log(`[ws-chat] WebSocket server listening on ws://localhost:${WS_PORT}/chat/ws`);
});
