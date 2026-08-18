/**
 * OpenITA — Server-Sent Events endpoint for realtime data synchronization.
 *
 * `GET /api/events` opens a long-lived SSE connection. The server pushes
 * a JSON-encoded `RealtimeEvent` every time a server action calls
 * `broadcastChange()` or `broadcastEvent()` (via the in-memory event bus).
 *
 * Clients auto-reconnect via the built-in `EventSource` retry (the server
 * sends `retry:` directives). Heartbeat comments (`:ping`) keep proxy
 * buffers open during idle periods.
 *
 * Rate limiting: each event is sent to every connected client without
 * deduplication — the client hook (`useRealtimeSync`) debounces refetches
 * per query-key so rapid mutations (e.g. batch approve) don't thrash the
 * server with parallel requests.
 */
import { subscribe, type RealtimeEvent } from "@/lib/realtime/event-bus";

export const runtime = "nodejs";

/** How often to send a heartbeat comment (keeps proxy / LB connections alive). */
const HEARTBEAT_INTERVAL_MS = 30_000;

export async function GET() {
  const encoder = new TextEncoder();

  let controller: ReadableStreamDefaultController<Uint8Array> | null = null;
  let heartbeat: ReturnType<typeof setInterval> | null = null;

  const stream = new ReadableStream<Uint8Array>({
    start(ctrl) {
      controller = ctrl;

      // SSE boilerplate — tell the client to reconnect after 5s on drop.
      ctrl.enqueue(encoder.encode("retry: 5000\n\n"));

      // Heartbeat every 30s to prevent proxy/LB timeout.
      heartbeat = setInterval(() => {
        try {
          ctrl.enqueue(encoder.encode(":ping\n\n"));
        } catch {
          // Stream closed — the interval is cleaned up below.
          if (heartbeat) clearInterval(heartbeat);
        }
      }, HEARTBEAT_INTERVAL_MS);
    },
    cancel() {
      if (heartbeat) clearInterval(heartbeat);
      controller = null;
    },
  });

  // Subscribe to the in-memory event bus. Every `emit()` call fans out to
  // all connected SSE clients; the unsubscribe runs when the stream closes.
  const unsubscribe = subscribe((event: RealtimeEvent) => {
    if (!controller) return;
    try {
      const payload = `data: ${JSON.stringify(event)}\n\n`;
      controller.enqueue(encoder.encode(payload));
    } catch {
      // Stream already closed — the bus will clean up via `cancel()`.
    }
  });

  // Clean up the subscription when the connection drops. The `cancel()`
  // callback on the ReadableStream handles the heartbeat, but we also
  // need to unsubscribe from the event bus.
  const originalCancel = stream.cancel.bind(stream);
  stream.cancel = async () => {
    unsubscribe();
    if (heartbeat) clearInterval(heartbeat);
    controller = null;
    return originalCancel();
  };

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no", // Nginx: disable response buffering
    },
  });
}
