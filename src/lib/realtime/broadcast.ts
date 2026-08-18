/**
 * OpenITA — Server-side broadcast helper.
 *
 * Provides a single `broadcastChange()` function that every server action
 * calls after a successful mutation. It maps the Next.js cache tag names
 * (used by `updateTag`) to the corresponding realtime event types, so the
 * SSE endpoint streams the right event to connected clients.
 *
 * Usage in a server action:
 * ```ts
 * import { broadcastChange } from "@/lib/realtime/broadcast";
 *
 * updateTag("news");
 * broadcastChange("news", { message: "Post published" });
 * ```
 */
import {
  emit,
  type RealtimeEvent,
  type RealtimeEventType,
} from "./event-bus";

/** Maps Next.js `unstable_cache` tag → realtime event type. */
const TAG_TO_EVENT: Record<string, RealtimeEventType> = {
  news: "news:change",
  pages: "pages:change",
  nav: "nav:change",
};

interface BroadcastOptions {
  /** Explicit event type override (when the tag doesn't map 1:1). */
  type?: RealtimeEventType;
  /** Optional entity id for targeted invalidation. */
  entityId?: string;
  /** Human-readable message shown in admin toasts. */
  message?: string;
}

/**
 * Broadcast a data-change event after a mutation.
 *
 * Accepts either a Next.js cache tag name (news / pages / nav) or an
 * explicit realtime event type. Extra options (entityId, message) are
 * forwarded to the SSE clients.
 */
export function broadcastChange(
  tagOrType: string,
  options?: BroadcastOptions,
): void {
  const type =
    options?.type ??
    TAG_TO_EVENT[tagOrType] ??
    (tagOrType.includes(":") ? (tagOrType as RealtimeEventType) : undefined);

  if (!type) {
    // Unknown tag — still broadcast so the admin can see something changed.
    console.warn(
      `[realtime] Unknown tag "${tagOrType}" — emitting a generic change event.`,
    );
  }

  emit({
    type: (type ?? "news:change") as RealtimeEventType,
    timestamp: Date.now(),
    entityId: options?.entityId,
    message: options?.message,
  });
}

/**
 * Convenience: broadcast a specific event type directly (when the caller
 * knows the domain, e.g. theme-actions or e-service-basic-actions).
 */
export function broadcastEvent(
  type: RealtimeEventType,
  options?: { entityId?: string; message?: string },
): void {
  emit({
    type,
    timestamp: Date.now(),
    entityId: options?.entityId,
    message: options?.message,
  });
}

export { connectedClients } from "./event-bus";
