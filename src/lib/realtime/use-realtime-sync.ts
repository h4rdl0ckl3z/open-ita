"use client";

/**
 * OpenITA — Client-side realtime synchronization hook.
 *
 * Subscribes to the `/api/events` SSE stream and automatically refetches
 * React Query caches whose keys match the incoming event type. Also exposes
 * the latest event so the UI can show a "new data available" indicator.
 *
 * Usage:
 * ```tsx
 * const { lastEvent, isConnected } = useRealtimeSync();
 * ```
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import type { RealtimeEvent, RealtimeEventType } from "./event-bus";

/** Maps a realtime event type to the React Query keys it should invalidate. */
const EVENT_TO_QUERY_KEYS: Record<RealtimeEventType, string[]> = {
  "news:change": ["news", "posts"],
  "pages:change": ["pages", "dynamic-pages"],
  "nav:change": ["nav", "navigation"],
  "ita:change": ["ita", "ita-documents", "ita-years", "ita-score-history"],
  "theme:change": ["theme", "theme-settings"],
  "settings:change": ["settings", "web-settings", "web-config"],
  "eservices:change": ["eservices", "e-services", "basic-eservices"],
  "approval:change": ["approval", "audit-logs"],
  "media:change": ["media", "covers"],
  "users:change": ["users"],
  "audit:change": ["audit-logs"],
  "org-chart:change": ["org-chart"],
};

export interface RealtimeSyncState {
  /** The most recent event received (or null). */
  lastEvent: RealtimeEvent | null;
  /** Whether the SSE connection is currently open. */
  isConnected: boolean;
  /** Number of reconnection attempts since the initial connection. */
  reconnectCount: number;
}

/**
 * Connect to the `/api/events` SSE stream and auto-refetch React Query
 * caches when data changes. Returns the connection state so the UI can
 * show a live indicator or "new data" badge.
 */
export function useRealtimeSync(): RealtimeSyncState {
  const queryClient = useQueryClient();
  const [lastEvent, setLastEvent] = useState<RealtimeEvent | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [reconnectCount, setReconnectCount] = useState(0);

  // Debounce refetches per query-key so rapid mutations (batch approve,
  // reorder nav) don't fire dozens of parallel requests.
  const pendingRefetches = useRef(new Set<string>());

  const scheduleRefetch = useCallback(
    (queryKey: string) => {
      if (pendingRefetches.current.has(queryKey)) return;
      pendingRefetches.current.add(queryKey);
      // Small debounce (150ms) — fast enough to feel instant, slow enough
      // to coalesce multiple events that arrive within one action.
      setTimeout(() => {
        pendingRefetches.current.delete(queryKey);
        queryClient.invalidateQueries({ queryKey: [queryKey] });
      }, 150);
    },
    [queryClient],
  );

  useEffect(() => {
    let eventSource: EventSource | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let unmounted = false;

    function connect() {
      if (unmounted) return;

      eventSource = new EventSource("/api/events");

      eventSource.onopen = () => {
        if (!unmounted) {
          setIsConnected(true);
          setReconnectCount(0);
        }
      };

      eventSource.onmessage = (msg) => {
        if (unmounted) return;
        try {
          const event: RealtimeEvent = JSON.parse(msg.data);
          setLastEvent(event);

          // Invalidate matching React Query caches.
          const queryKeys = EVENT_TO_QUERY_KEYS[event.type];
          if (queryKeys) {
            for (const key of queryKeys) {
              scheduleRefetch(key);
            }
          }

          // Also invalidate any query whose key starts with the event type
          // prefix (e.g. "news" matches ["news", "news:list", "news:detail"]).
          const prefix = event.type.split(":")[0];
          if (prefix) {
            scheduleRefetch(prefix);
          }
        } catch {
          // Malformed event — ignore.
        }
      };

      eventSource.onerror = () => {
        if (unmounted) return;
        setIsConnected(false);
        eventSource?.close();
        // Exponential backoff: 2s, 4s, 8s, capped at 30s.
        const delay = Math.min(30_000, 2_000 * Math.pow(2, reconnectCount));
        setReconnectCount((n) => n + 1);
        reconnectTimer = setTimeout(connect, delay);
      };
    }

    connect();

    return () => {
      unmounted = true;
      eventSource?.close();
      if (reconnectTimer) clearTimeout(reconnectTimer);
      pendingRefetches.current.clear();
    };
  }, [scheduleRefetch, reconnectCount]);

  return { lastEvent, isConnected, reconnectCount };
}
