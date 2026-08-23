/**
 * OpenITA — Shared in-memory chat broadcast layer.
 *
 * Both the SSE route (/api/chat/events) and the WebSocket server (ws-chat.ts)
 * register listeners here. The SSE route runs inside the Next.js process; the
 * WS server runs as a separate Docker container but receives broadcasts via
 * HTTP POST endpoints on the WS server (called from chat-actions.ts).
 *
 * In-memory listeners are per-process; sufficient for single-instance
 * deployments. For multi-instance scaling, replace with Redis Pub/Sub.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Listener = (data: string) => void;

export interface BroadcastMessageParams {
  sessionId: number;
  message: {
    id: number;
    role: string;
    senderId: string | null;
    content: string;
    createdAt: Date;
  };
  visitorId?: string;
}

export interface BroadcastSessionChangeParams {
  sessionId: number;
  status: string;
  assignedAgentId?: string | null;
}

// ---------------------------------------------------------------------------
// In-memory listener maps (singleton — same reference across all importers)
// ---------------------------------------------------------------------------

const sessionListeners = new Map<number, Set<Listener>>();
const visitorListeners = new Map<string, Set<Listener>>();

// ---------------------------------------------------------------------------
// Broadcast helpers
// ---------------------------------------------------------------------------

/**
 * Broadcast a new chat message to all connected SSE clients for a session.
 * Called by chat-actions after inserting a message into the database.
 */
export function broadcastChatMessage(params: BroadcastMessageParams) {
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
export function broadcastChatSessionChange(
  params: BroadcastSessionChangeParams,
) {
  const payload = `event: session\ndata: ${JSON.stringify(params)}\n\n`;
  const listeners = sessionListeners.get(params.sessionId);
  if (listeners) for (const send of listeners) send(payload);
}

// ---------------------------------------------------------------------------
// Registration helpers (used by the SSE route handler)
// ---------------------------------------------------------------------------

/**
 * Register a listener for a session. Returns a cleanup function.
 */
export function registerSessionListener(
  sessionId: number,
  send: Listener,
): () => void {
  if (!sessionListeners.has(sessionId))
    sessionListeners.set(sessionId, new Set());
  sessionListeners.get(sessionId)!.add(send);

  return () => {
    sessionListeners.get(sessionId)?.delete(send);
    if (sessionListeners.get(sessionId)?.size === 0)
      sessionListeners.delete(sessionId);
  };
}

/**
 * Register a listener for a visitor. Returns a cleanup function.
 */
export function registerVisitorListener(
  visitorId: string,
  send: Listener,
): () => void {
  if (!visitorListeners.has(visitorId))
    visitorListeners.set(visitorId, new Set());
  visitorListeners.get(visitorId)!.add(send);

  return () => {
    visitorListeners.get(visitorId)?.delete(send);
    if (visitorListeners.get(visitorId)?.size === 0)
      visitorListeners.delete(visitorId);
  };
}
