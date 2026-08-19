/**
 * OpenITA — Unified chat transport hook.
 *
 * Automatically selects the best real-time transport:
 * 1. WebSocket (ws://localhost:3001/chat/ws) — bidirectional, low latency
 * 2. SSE (/api/chat/events) — fallback, server→client only
 *
 * Features:
 * - Auto-reconnection with exponential backoff (1s → 2s → 4s → … → 30s max)
 * - Transport health checks (detects when WS server is available)
 * - Connection status events for UI feedback
 */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type TransportType = "websocket" | "sse" | "none";
export type ConnectionStatus = "connecting" | "connected" | "disconnected" | "error";

export interface ChatTransportMessage {
  type: "message" | "session" | "connected" | "heartbeat" | "pong";
  data: unknown;
}

export interface UseChatTransportOptions {
  sessionId?: number | null;
  visitorId?: string | null;
  enabled?: boolean;
}

export interface UseChatTransportResult {
  transport: TransportType;
  status: ConnectionStatus;
  lastMessage: ChatTransportMessage | null;
  reconnect: () => void;
  send: (data: Record<string, unknown>) => void;
}

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const WS_URL = process.env.NEXT_PUBLIC_WS_CHAT_URL || "ws://localhost:3001/chat/ws";
const RECONNECT_BASE_MS = 1000;
const RECONNECT_MAX_MS = 30_000;
const HEALTH_CHECK_INTERVAL_MS = 30_000;

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useChatTransport({
  sessionId,
  visitorId,
  enabled = true,
}: UseChatTransportOptions): UseChatTransportResult {
  const [transport, setTransport] = useState<TransportType>("none");
  const [status, setStatus] = useState<ConnectionStatus>("disconnected");
  const [lastMessage, setLastMessage] = useState<ChatTransportMessage | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const esRef = useRef<EventSource | null>(null);
  const retryCountRef = useRef(0);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const healthTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const wsAvailableRef = useRef(true);
  // Stable refs for callbacks that need to read latest values without re-creating
  const connectSSERef = useRef<() => void>(() => {});
  const connectWebSocketRef = useRef<() => void>(() => {});

  // ── Cleanup ──────────────────────────────────────────────────────────
  const cleanup = useCallback(() => {
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    if (healthTimerRef.current) {
      clearInterval(healthTimerRef.current);
      healthTimerRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (esRef.current) {
      esRef.current.close();
      esRef.current = null;
    }
  }, []);

  // ── SSE connect ──────────────────────────────────────────────────────
  const connectSSE = useCallback(() => {
    if (!enabled) return;

    const params = new URLSearchParams();
    if (sessionId) params.set("sessionId", String(sessionId));
    if (visitorId) params.set("visitorId", visitorId);
    const url = `/api/chat/events?${params}`;

    setStatus("connecting");
    setTransport("sse");

    const es = new EventSource(url);
    esRef.current = es;

    es.addEventListener("connected", () => {
      setStatus("connected");
      retryCountRef.current = 0;
    });

    es.addEventListener("message", (event) => {
      try {
        const data = JSON.parse(event.data);
        setLastMessage({ type: "message", data });
      } catch {
        // malformed
      }
    });

    es.addEventListener("session", (event) => {
      try {
        const data = JSON.parse(event.data);
        setLastMessage({ type: "session", data });
      } catch {
        // malformed
      }
    });

    es.addEventListener("heartbeat", () => {
      setLastMessage({ type: "heartbeat", data: Date.now() });
    });

    es.onerror = () => {
      es.close();
      esRef.current = null;
      setStatus("disconnected");
      const delay = Math.min(
        RECONNECT_BASE_MS * 2 ** retryCountRef.current,
        RECONNECT_MAX_MS,
      );
      retryCountRef.current += 1;
      retryTimerRef.current = setTimeout(connectSSERef.current, delay);
    };
  }, [sessionId, visitorId, enabled]);

  // Keep ref in sync
  // eslint-disable-next-line react-hooks/refs
  connectSSERef.current = connectSSE;

  // ── WebSocket connect ────────────────────────────────────────────────
  const connectWebSocket = useCallback(() => {
    if (!wsAvailableRef.current || !enabled) return;

    const params = new URLSearchParams();
    if (sessionId) params.set("sessionId", String(sessionId));
    if (visitorId) params.set("visitorId", visitorId);
    const url = `${WS_URL}?${params}`;

    setStatus("connecting");
    setTransport("websocket");

    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        setStatus("connected");
        retryCountRef.current = 0;
      };

      ws.onmessage = (event) => {
        try {
          const msg: ChatTransportMessage = JSON.parse(event.data);
          setLastMessage(msg);
        } catch {
          // malformed
        }
      };

      ws.onerror = () => {
        wsAvailableRef.current = false;
        setStatus("error");
        connectSSERef.current();
      };

      ws.onclose = (event) => {
        wsRef.current = null;
        if (event.code === 4000) {
          setStatus("error");
          return;
        }
        setStatus("disconnected");
        const delay = Math.min(
          RECONNECT_BASE_MS * 2 ** retryCountRef.current,
          RECONNECT_MAX_MS,
        );
        retryCountRef.current += 1;
        retryTimerRef.current = setTimeout(connectWebSocketRef.current, delay);
      };
    } catch {
      wsAvailableRef.current = false;
      connectSSERef.current();
    }
  }, [sessionId, visitorId, enabled]);

  // Keep ref in sync
  // eslint-disable-next-line react-hooks/refs
  connectWebSocketRef.current = connectWebSocket;

  // ── Connect on mount / param change ──────────────────────────────────
  useEffect(() => {
    if (!enabled || (!sessionId && !visitorId)) {
      cleanup();
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStatus("disconnected");
      setTransport("none");
      return;
    }

    wsAvailableRef.current = true;
    retryCountRef.current = 0;
    connectWebSocket();

    return cleanup;
  }, [sessionId, visitorId, enabled, connectWebSocket, cleanup]);

  // ── Health check: periodically try to upgrade from SSE → WS ─────────
  useEffect(() => {
    if (transport === "sse" && enabled && wsAvailableRef.current) {
      healthTimerRef.current = setInterval(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN) return;
        cleanup();
        retryCountRef.current = 0;
        wsAvailableRef.current = true;
        connectWebSocket();
      }, HEALTH_CHECK_INTERVAL_MS);
    }
    return () => {
      if (healthTimerRef.current) clearInterval(healthTimerRef.current);
    };
  }, [transport, enabled, connectWebSocket, cleanup]);

  // ── Reconnect ────────────────────────────────────────────────────────
  const reconnect = useCallback(() => {
    cleanup();
    retryCountRef.current = 0;
    wsAvailableRef.current = true;
    connectWebSocket();
  }, [cleanup, connectWebSocket]);

  // ── Send via WebSocket ───────────────────────────────────────────────
  const send = useCallback((data: Record<string, unknown>) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
    }
  }, []);

  return { transport, status, lastMessage, reconnect, send };
}
