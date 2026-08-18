/**
 * OpenITA — In-memory pub/sub event bus for realtime data synchronization.
 *
 * Server actions write to the bus after every mutation; the SSE endpoint
 * (/api/events) reads from it and streams events to connected clients.
 *
 * The bus lives in-process only — for multi-instance deployments behind a
 * load balancer, PostgreSQL LISTEN/NOTIFY can be layered on top (the `emit`
 * function is intentionally async-friendly so callers don't care).
 */

export type RealtimeEventType =
  | "news:change"
  | "pages:change"
  | "nav:change"
  | "ita:change"
  | "theme:change"
  | "settings:change"
  | "eservices:change"
  | "approval:change"
  | "media:change"
  | "users:change"
  | "audit:change"
  | "org-chart:change";

export interface RealtimeEvent {
  type: RealtimeEventType;
  /** When the mutation occurred (server clock). */
  timestamp: number;
  /** Optional entity id for targeted invalidation. */
  entityId?: string;
  /** Brief human-readable description (shown in the admin toast). */
  message?: string;
}

type Listener = (event: RealtimeEvent) => void;

const listeners = new Set<Listener>();

/** Subscribe to realtime events. Returns an unsubscribe function. */
export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Broadcast a data-change event to all connected SSE clients.
 *
 * Called by server actions after every successful mutation. The event is
 * synchronously fanned out to all listeners (the SSE endpoint holds the
 * long-lived connections and writes to each response stream).
 */
export function emit(event: RealtimeEvent): void {
  for (const listener of listeners) {
    try {
      listener(event);
    } catch {
      // A broken listener must not block other clients or the action itself.
    }
  }
}

/** Number of currently connected SSE clients (for the admin dashboard). */
export function connectedClients(): number {
  return listeners.size;
}
