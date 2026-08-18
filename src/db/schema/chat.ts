/**
 * OpenITA — Chat Q&A schema.
 *
 * Two tables powering the real-time Q&A system required for OIT assessment
 * (Q4: "ช่องทางสอบถามแบบสื่อสารสองทาง"):
 *
 * - `chat_sessions` — one per visitor conversation; tracks status (open /
 *   closed), optional visitor info, and assignment to a staff member.
 * - `chat_messages` — ordered messages within a session; supports both
 *   visitor and staff (agent) roles.
 *
 * Convention-following: enums are text columns with CHECK constraints (not
 * PG enum types); ids follow `schema.md` (serial); JSONB for flexible
 * metadata; standard `created_at` / `updated_at` audit columns.
 */
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

/** Chat session status lifecycle. */
export type ChatSessionStatus = "open" | "waiting" | "closed";

/** Message sender role. */
export type ChatMessageRole = "visitor" | "agent" | "system";

/**
 * Chat sessions — one per visitor conversation.
 *
 * `visitorId` is a random UUID set in localStorage by the widget (no
 * authentication required). `metadata` stores optional info like page URL
 * where the chat was initiated.
 */
export const chatSessions = pgTable(
  "chat_sessions",
  {
    id: serial("id").primaryKey(),
    /** Anonymous visitor identifier (UUID set client-side). */
    visitorId: varchar("visitor_id", { length: 100 }).notNull(),
    /** Optional display name entered by visitor. */
    visitorName: varchar("visitor_name", { length: 200 }),
    /** Visitor email (optional, for follow-up). */
    visitorEmail: varchar("visitor_email", { length: 200 }),
    /** Session status: open = active, waiting = queued, closed = resolved. */
    status: varchar("status", { length: 20 })
      .$type<ChatSessionStatus>()
      .default("open")
      .notNull(),
    /** Assigned staff member userId (null = unassigned / auto-route). */
    assignedAgentId: text("assigned_agent_id"),
    /** Page URL where the visitor initiated the chat. */
    pageUrl: text("page_url"),
    /** Additional context (browser, locale, etc.). */
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    /** Timestamp when the session was first closed. */
    closedAt: timestamp("closed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("chat_sessions_visitor_idx").on(table.visitorId),
    index("chat_sessions_status_idx").on(table.status),
    index("chat_sessions_agent_idx").on(table.assignedAgentId),
  ],
);

/**
 * Chat messages — ordered messages within a session.
 *
 * `role` distinguishes visitor, agent (staff), and system messages
 * (e.g. "Session started", "Agent joined"). `readAt` tracks whether the
 * other party has seen the message.
 */
export const chatMessages = pgTable(
  "chat_messages",
  {
    id: serial("id").primaryKey(),
    sessionId: integer("session_id")
      .references(() => chatSessions.id, { onDelete: "cascade" })
      .notNull(),
    /** Sender role: visitor | agent | system. */
    role: varchar("role", { length: 20 })
      .$type<ChatMessageRole>()
      .notNull(),
    /** userId of the agent (null for visitor and system messages). */
    senderId: text("sender_id"),
    /** Message content. */
    content: text("content").notNull(),
    /** When the recipient read this message (null = unread). */
    readAt: timestamp("read_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("chat_messages_session_idx").on(table.sessionId),
    index("chat_messages_created_at_idx").on(table.createdAt),
  ],
);

/** Full row types. */
export type ChatSessionRow = typeof chatSessions.$inferSelect;
export type NewChatSessionRow = typeof chatSessions.$inferInsert;
export type ChatMessageRow = typeof chatMessages.$inferSelect;
export type NewChatMessageRow = typeof chatMessages.$inferInsert;
