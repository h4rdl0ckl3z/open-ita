/**
 * OpenITA — Chat Q&A server actions.
 *
 * Thin client layer that proxies all chat operations to the e-Chat
 * microservice (chat-service on port 4005, accessed via the API gateway).
 *
 * The microservice owns the database; the portal never touches chat tables
 * directly anymore.
 *
 * When the chat-service is unavailable (demo mode / local dev without
 * Docker), actions return graceful empty results so the UI still renders.
 */
"use server";

const CHAT_SERVICE_URL =
  process.env.CHAT_SERVICE_URL || "http://localhost:4005";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function chatApi<T>(
  path: string,
  init?: RequestInit,
): Promise<T | null> {
  try {
    const res = await fetch(`${CHAT_SERVICE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    // Chat-service unavailable — graceful fallback
    return null;
  }
}

// ---------------------------------------------------------------------------
// Types (mirrors the microservice response shapes)
// ---------------------------------------------------------------------------

interface ChatSession {
  id: number;
  visitorId: string;
  visitorName: string | null;
  visitorEmail: string | null;
  status: string;
  assignedAgentId: string | null;
  pageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  closedAt: string | null;
  metadata: Record<string, unknown> | null;
}

interface ChatMessage {
  id: number;
  sessionId: number;
  role: string;
  senderId: string | null;
  content: string;
  readAt: string | null;
  createdAt: string;
}

interface SessionSummary {
  id: number;
  visitorId: string;
  visitorName: string | null;
  visitorEmail: string | null;
  status: string;
  assignedAgentId: string | null;
  pageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  unreadCount: number;
}

// ---------------------------------------------------------------------------
// Public actions (visitor widget)
// ---------------------------------------------------------------------------

/**
 * Create a new chat session when a visitor opens the widget.
 */
export async function createChatSession(params: {
  visitorId: string;
  visitorName?: string;
  visitorEmail?: string;
  pageUrl?: string;
  metadata?: Record<string, unknown>;
}) {
  const result = await chatApi<{ success: boolean; data: ChatSession }>(
    "/api/v1/chat/sessions",
    {
      method: "POST",
      body: JSON.stringify(params),
    },
  );

  if (!result?.success) return null;

  // Convert date strings back to Date objects for the UI
  return {
    ...result.data,
    createdAt: new Date(result.data.createdAt),
    updatedAt: new Date(result.data.updatedAt),
  };
}

/**
 * Send a message in an existing chat session.
 */
export async function sendChatMessage(params: {
  sessionId: number;
  role: "visitor" | "agent";
  senderId?: string;
  content: string;
}) {
  const result = await chatApi<{ success: boolean; data: ChatMessage }>(
    `/api/v1/chat/sessions/${params.sessionId}/messages`,
    {
      method: "POST",
      body: JSON.stringify({
        role: params.role,
        senderId: params.senderId,
        content: params.content,
      }),
    },
  );

  if (!result?.success) return null;

  return {
    ...result.data,
    createdAt: new Date(result.data.createdAt),
    readAt: result.data.readAt ? new Date(result.data.readAt) : null,
  };
}

/**
 * Fetch messages for a session, ordered by creation time.
 */
export async function getChatMessages(params: {
  sessionId: number;
  markAsRead?: boolean;
  readerRole?: "visitor" | "agent";
}) {
  const queryParts: string[] = [];
  if (params.markAsRead) queryParts.push("markAsRead=true");
  if (params.readerRole) queryParts.push(`readerRole=${params.readerRole}`);
  const query = queryParts.length ? `?${queryParts.join("&")}` : "";

  const result = await chatApi<{ success: boolean; data: ChatMessage[] }>(
    `/api/v1/chat/sessions/${params.sessionId}/messages${query}`,
  );

  if (!result?.success) return [];

  return result.data.map((msg) => ({
    ...msg,
    createdAt: new Date(msg.createdAt),
    readAt: msg.readAt ? new Date(msg.readAt) : null,
  }));
}

/**
 * Get all sessions for a specific visitor.
 */
export async function getVisitorSessions(visitorId: string) {
  const result = await chatApi<{ success: boolean; data: ChatSession[] }>(
    `/api/v1/chat/sessions/visitor/${visitorId}`,
  );

  if (!result?.success) return [];

  return result.data.map((s) => ({
    ...s,
    createdAt: new Date(s.createdAt),
    updatedAt: new Date(s.updatedAt),
    closedAt: s.closedAt ? new Date(s.closedAt) : null,
  }));
}

// ---------------------------------------------------------------------------
// Admin / Agent actions
// ---------------------------------------------------------------------------

/**
 * Get open and waiting sessions for the admin dashboard.
 */
export async function getOpenChatSessions() {
  const result = await chatApi<{
    success: boolean;
    data: SessionSummary[];
  }>("/api/v1/chat/sessions/open");

  if (!result?.success) return [];

  return result.data.map((s) => ({
    ...s,
    createdAt: new Date(s.createdAt),
    updatedAt: new Date(s.updatedAt),
  }));
}

/**
 * Get all sessions (admin view with pagination).
 */
export async function getAllChatSessions(params?: {
  status?: string;
  limit?: number;
  offset?: number;
}) {
  const queryParts: string[] = [];
  if (params?.status) queryParts.push(`status=${params.status}`);
  if (params?.limit) queryParts.push(`limit=${params.limit}`);
  if (params?.offset) queryParts.push(`offset=${params.offset}`);
  const query = queryParts.length ? `?${queryParts.join("&")}` : "";

  const result = await chatApi<{ success: boolean; data: ChatSession[] }>(
    `/api/v1/chat/sessions${query}`,
  );

  if (!result?.success) return [];

  return result.data.map((s) => ({
    ...s,
    createdAt: new Date(s.createdAt),
    updatedAt: new Date(s.updatedAt),
    closedAt: s.closedAt ? new Date(s.closedAt) : null,
  }));
}

/**
 * Close a chat session.
 */
export async function closeChatSession(sessionId: number) {
  const result = await chatApi<{ success: boolean; data: ChatSession }>(
    `/api/v1/chat/sessions/${sessionId}/close`,
    { method: "POST" },
  );

  if (!result?.success) return null;

  return {
    ...result.data,
    createdAt: new Date(result.data.createdAt),
    updatedAt: new Date(result.data.updatedAt),
    closedAt: result.data.closedAt ? new Date(result.data.closedAt) : null,
  };
}

/**
 * Assign an agent to a session.
 */
export async function assignAgent(sessionId: number, agentId: string) {
  const result = await chatApi<{ success: boolean; data: ChatSession }>(
    `/api/v1/chat/sessions/${sessionId}/assign`,
    {
      method: "POST",
      body: JSON.stringify({ agentId }),
    },
  );

  if (!result?.success) return null;

  return {
    ...result.data,
    createdAt: new Date(result.data.createdAt),
    updatedAt: new Date(result.data.updatedAt),
    closedAt: result.data.closedAt ? new Date(result.data.closedAt) : null,
  };
}

/**
 * Get unread message count for a session.
 */
export async function getUnreadCount(
  sessionId: number,
  readerRole: "visitor" | "agent",
) {
  const result = await chatApi<{ success: boolean; count: number }>(
    `/api/v1/chat/sessions/${sessionId}/unread?readerRole=${readerRole}`,
  );

  return result?.count ?? 0;
}
