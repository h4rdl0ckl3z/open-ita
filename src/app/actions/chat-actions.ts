/**
 * OpenITA — Chat Q&A server actions (built-in).
 *
 * All chat operations run against the portal's own PostgreSQL database
 * via Drizzle ORM — no external service dependency.
 *
 * Tables: chat_sessions, chat_messages (src/db/schema/chat.ts)
 */
"use server";

import { eq, and, desc, sql, isNull } from "drizzle-orm";

import { getDb } from "@/db";
import { chatSessions, chatMessages } from "@/db/schema/chat";

import {
  broadcastChatMessage,
  broadcastChatSessionChange,
} from "@/lib/chat-broadcast";

// ---------------------------------------------------------------------------
// WebSocket broadcast helper (calls the separate ws-chat process)
// ---------------------------------------------------------------------------

const WS_URL = process.env.WS_CHAT_URL || "http://localhost:3001";

async function broadcastToWs(payload: Record<string, unknown>) {
  try {
    await fetch(`${WS_URL}/broadcast`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    // WS server may not be running — that's OK, SSE fallback handles it
  }
}

async function broadcastSessionToWs(payload: Record<string, unknown>) {
  try {
    await fetch(`${WS_URL}/session-broadcast`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    // WS server may not be running
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Safe db accessor — returns null when DATABASE_URL is not configured. */
function db() {
  try {
    return getDb();
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Types (match the shapes the UI components expect)
// ---------------------------------------------------------------------------

interface ChatSession {
  id: number;
  visitorId: string;
  visitorName: string | null;
  visitorEmail: string | null;
  status: string;
  assignedAgentId: string | null;
  pageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
  closedAt: Date | null;
  metadata: Record<string, unknown> | null;
}

interface ChatMessage {
  id: number;
  sessionId: number;
  role: string;
  senderId: string | null;
  content: string;
  readAt: Date | null;
  createdAt: Date;
}

interface SessionSummary {
  id: number;
  visitorId: string;
  visitorName: string | null;
  visitorEmail: string | null;
  status: string;
  assignedAgentId: string | null;
  pageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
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
}): Promise<ChatSession | null> {
  const d = db();
  if (!d) return null;

  const [session] = await d
    .insert(chatSessions)
    .values({
      visitorId: params.visitorId,
      visitorName: params.visitorName,
      visitorEmail: params.visitorEmail,
      pageUrl: params.pageUrl,
      metadata: params.metadata,
      status: "open",
    })
    .returning();

  // Auto-send system welcome message
  if (session) {
    await d.insert(chatMessages).values({
      sessionId: session.id,
      role: "system",
      content: "การสนทนาเริ่มต้นแล้ว / Conversation started",
    });
  }

  return session ?? null;
}

/**
 * Send a message in an existing chat session.
 */
export async function sendChatMessage(params: {
  sessionId: number;
  role: "visitor" | "agent";
  senderId?: string;
  content: string;
}): Promise<ChatMessage | null> {
  const d = db();
  if (!d) return null;

  // Verify session exists and is open
  const [session] = await d
    .select()
    .from(chatSessions)
    .where(eq(chatSessions.id, params.sessionId))
    .limit(1);

  if (!session) return null;
  if (session.status === "closed") return null;

  const [message] = await d
    .insert(chatMessages)
    .values({
      sessionId: params.sessionId,
      role: params.role,
      senderId: params.senderId,
      content: params.content,
    })
    .returning();

  // Update session timestamp
  await d
    .update(chatSessions)
    .set({ updatedAt: new Date() })
    .where(eq(chatSessions.id, params.sessionId));

  // Broadcast via SSE (Next.js process) + WebSocket (separate process)
  if (message && session) {
    const broadcastPayload = {
      sessionId: params.sessionId,
      message: {
        id: message.id,
        role: message.role,
        senderId: message.senderId,
        content: message.content,
        createdAt: message.createdAt,
      },
      visitorId: session.visitorId,
    };
    broadcastChatMessage(broadcastPayload);
    broadcastToWs(broadcastPayload);
  }

  return message ?? null;
}

/**
 * Fetch messages for a session, ordered by creation time.
 */
export async function getChatMessages(params: {
  sessionId: number;
  markAsRead?: boolean;
  readerRole?: "visitor" | "agent";
}): Promise<ChatMessage[]> {
  const d = db();
  if (!d) return [];

  const messages = await d
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.sessionId, params.sessionId))
    .orderBy(chatMessages.createdAt);

  // Mark unread messages from the other party as read
  if (params.markAsRead && params.readerRole) {
    const oppositeRole =
      params.readerRole === "visitor" ? "agent" : "visitor";
    await d
      .update(chatMessages)
      .set({ readAt: new Date() })
      .where(
        and(
          eq(chatMessages.sessionId, params.sessionId),
          eq(chatMessages.role, oppositeRole),
          isNull(chatMessages.readAt),
        ),
      );
  }

  return messages;
}

/**
 * Get all sessions for a specific visitor.
 */
export async function getVisitorSessions(
  visitorId: string,
): Promise<ChatSession[]> {
  const d = db();
  if (!d) return [];

  return d
    .select()
    .from(chatSessions)
    .where(eq(chatSessions.visitorId, visitorId))
    .orderBy(desc(chatSessions.createdAt));
}

// ---------------------------------------------------------------------------
// Admin / Agent actions
// ---------------------------------------------------------------------------

/**
 * Get open and waiting sessions for the admin dashboard.
 */
export async function getOpenChatSessions(): Promise<SessionSummary[]> {
  const d = db();
  if (!d) return [];

  return d
    .select({
      id: chatSessions.id,
      visitorId: chatSessions.visitorId,
      visitorName: chatSessions.visitorName,
      visitorEmail: chatSessions.visitorEmail,
      status: chatSessions.status,
      assignedAgentId: chatSessions.assignedAgentId,
      pageUrl: chatSessions.pageUrl,
      createdAt: chatSessions.createdAt,
      updatedAt: chatSessions.updatedAt,
      unreadCount: sql<number>`count(case when ${chatMessages.role} = 'visitor' and ${chatMessages.readAt} is null then 1 end)`,
    })
    .from(chatSessions)
    .leftJoin(chatMessages, eq(chatMessages.sessionId, chatSessions.id))
    .where(sql`${chatSessions.status} in ('open', 'waiting')`)
    .groupBy(chatSessions.id)
    .orderBy(desc(chatSessions.updatedAt));
}

/**
 * Get all sessions (admin view).
 */
export async function getAllChatSessions(): Promise<ChatSession[]> {
  const d = db();
  if (!d) return [];

  return d
    .select()
    .from(chatSessions)
    .orderBy(desc(chatSessions.createdAt));
}

/**
 * Close a chat session.
 */
export async function closeChatSession(
  sessionId: number,
): Promise<ChatSession | null> {
  const d = db();
  if (!d) return null;

  const [updated] = await d
    .update(chatSessions)
    .set({
      status: "closed",
      closedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(chatSessions.id, sessionId))
    .returning();

  if (updated) {
    await d.insert(chatMessages).values({
      sessionId,
      role: "system",
      content: "การสนทนาสิ้นสุดแล้ว / Conversation closed",
    });
  }

  // Broadcast session change via SSE + WebSocket
  broadcastChatSessionChange({ sessionId, status: "closed" });
  broadcastSessionToWs({ sessionId, status: "closed" });

  return updated ?? null;
}

/**
 * Assign an agent to a session.
 */
export async function assignAgent(
  sessionId: number,
  agentId: string,
): Promise<ChatSession | null> {
  const d = db();
  if (!d) return null;

  const [updated] = await d
    .update(chatSessions)
    .set({
      assignedAgentId: agentId,
      updatedAt: new Date(),
    })
    .where(eq(chatSessions.id, sessionId))
    .returning();

  if (updated) {
    await d.insert(chatMessages).values({
      sessionId,
      role: "system",
      content: `Agent ${agentId} joined the conversation`,
    });
  }

  // Broadcast session change via SSE + WebSocket
  broadcastChatSessionChange({
    sessionId,
    status: updated.status,
    assignedAgentId: agentId,
  });
  broadcastSessionToWs({
    sessionId,
    status: updated.status,
    assignedAgentId: agentId,
  });

  return updated ?? null;
}

/**
 * Get unread message count for a session.
 */
export async function getUnreadCount(
  sessionId: number,
  readerRole: "visitor" | "agent",
): Promise<number> {
  const d = db();
  if (!d) return 0;

  const oppositeRole = readerRole === "visitor" ? "agent" : "visitor";

  const [result] = await d
    .select({ count: sql<number>`count(*)` })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.sessionId, sessionId),
        eq(chatMessages.role, oppositeRole),
        isNull(chatMessages.readAt),
      ),
    );

  return result?.count ?? 0;
}
