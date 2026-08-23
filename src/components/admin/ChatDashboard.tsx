"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  MessageCircle,
  Send,
  User,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  getOpenChatSessions,
  getChatMessages,
  sendChatMessage,
  closeChatSession,
  assignAgent,
} from "@/app/actions/chat-actions";
import { useChatTransport } from "@/components/chat/useChatTransport";
/** Chat message shape returned by the chat-service API. */
interface ChatMessageRow {
  id: number;
  sessionId: number;
  role: string;
  senderId: string | null;
  content: string;
  readAt: Date | null;
  createdAt: Date;
}
import type { Locale } from "@/i18n/config";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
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
// ChatDashboard component
// ---------------------------------------------------------------------------
interface ChatDashboardProps {
  lang: Locale;
}

export function ChatDashboard({ lang }: ChatDashboardProps) {
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [selectedSession, setSelectedSession] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessageRow[]>([]);
  const [input, setInput] = useState("");
  const [agentId] = useState("admin"); // TODO: get from auth session
  const scrollRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  // Unified transport: WebSocket (bidirectional) with SSE fallback
  const { transport, status, lastMessage, reconnect } = useChatTransport({
    sessionId: selectedSession,
    enabled: !!selectedSession,
  });

  const isConnected = status === "connected";

  // Fetch open sessions
  const fetchSessions = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getOpenChatSessions();
      setSessions(data as SessionSummary[]);
    } catch {
      // ignore
    }
    setLoading(false);
  }, []);

  // Initial load (fetchSessions uses setState internally — standard data-fetching pattern)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard data-fetching pattern
    fetchSessions();
  }, [fetchSessions]);

  // Auto-refresh sessions every 30s
  useEffect(() => {
    const interval = setInterval(fetchSessions, 30_000);
    return () => clearInterval(interval);
  }, [fetchSessions]);

  // Load messages when selecting a session
  useEffect(() => {
    if (!selectedSession) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset on session change
      setMessages([]);
      return;
    }
    let cancelled = false;
    getChatMessages({
      sessionId: selectedSession,
      markAsRead: true,
      readerRole: "agent",
    }).then((msgs) => {
      if (!cancelled) {
        setMessages(msgs);
        fetchSessions();
      }
    });
    return () => { cancelled = true; };
  }, [selectedSession, fetchSessions]);

  // Handle incoming transport messages (subscription callback pattern)
  useEffect(() => {
    if (!lastMessage) return;
    if (lastMessage.type === "message") {
      const msg = lastMessage.data as ChatMessageRow;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- subscription callback
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, { ...msg, createdAt: new Date(msg.createdAt) }];
      });
    } else if (lastMessage.type === "session") {
      const data = lastMessage.data as { status: string };
      if (data.status === "closed") {
        setSelectedSession(null);
        fetchSessions();
      }
    }
  }, [lastMessage, fetchSessions]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Send message as agent
  const handleSend = useCallback(async () => {
    if (!input.trim() || !selectedSession) return;

    const content = input.trim();
    setInput("");

    const msg = await sendChatMessage({
      sessionId: selectedSession,
      role: "agent",
      senderId: agentId,
      content,
    });

    if (msg) {
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    }
  }, [input, selectedSession, agentId]);

  // Close session
  const handleClose = useCallback(
    async (sessionId: number) => {
      await closeChatSession(sessionId);
      if (selectedSession === sessionId) {
        setSelectedSession(null);
      }
      fetchSessions();
    },
    [selectedSession, fetchSessions],
  );

  // Assign self to session
  const handleAssign = useCallback(
    async (sessionId: number) => {
      await assignAgent(sessionId, agentId);
      fetchSessions();
    },
    [agentId, fetchSessions],
  );

  // Keyboard shortcut
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Format helpers
  const formatTime = (date: Date) =>
    new Date(date).toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const formatRelative = (date: Date) => {
    const diff = Date.now() - new Date(date).getTime(); // eslint-disable-line react-hooks/purity -- render-time helper
    const mins = Math.floor(diff / 60_000);
    if (mins < 1) return "เมื่อสักครู่";
    if (mins < 60) return `${mins} นาทีที่แล้ว`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} ชม. ที่แล้ว`;
    return `${Math.floor(hours / 24)} วันที่แล้ว`;
  };

  return (
    <div className="flex flex-1 overflow-hidden" style={{ height: "calc(100vh - 8rem)" }}>
      {/* Session list panel */}
      <div className="w-80 border-r border-border flex flex-col shrink-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="text-sm font-medium">
            {lang === "th" ? "สนทนาที่เปิดอยู่" : "Open Chats"}
            <Badge variant="secondary" className="ml-2">
              {sessions.length}
            </Badge>
          </h2>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            onClick={fetchSessions}
          >
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>

        <ScrollArea className="flex-1">
          <div className="divide-y divide-border">
            {sessions.length === 0 && !loading && (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <MessageCircle className="size-8 mb-2 opacity-50" />
                <p className="text-sm">
                  {lang === "th"
                    ? "ยังไม่มีสนทนา"
                    : "No conversations yet"}
                </p>
              </div>
            )}
            {sessions.map((session) => (
              <button
                key={session.id}
                onClick={() => setSelectedSession(session.id)}
                className={`w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors ${
                  selectedSession === session.id ? "bg-muted" : ""
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <User className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {session.visitorName ||
                          `Visitor ${session.visitorId.slice(0, 8)}...`}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {session.pageUrl
                          ? new URL(session.pageUrl).pathname
                          : "N/A"}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-[10px] text-muted-foreground">
                      {formatRelative(session.updatedAt)}
                    </span>
                    {session.unreadCount > 0 && (
                      <Badge
                        variant="destructive"
                        className="size-5 p-0 flex items-center justify-center text-[10px]"
                      >
                        {session.unreadCount}
                      </Badge>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Chat panel */}
      <div className="flex flex-1 flex-col">
        {selectedSession ? (
          <>
            {/* Chat header */}
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <span
                  className={`size-2 rounded-full ${
                    isConnected ? "bg-green-500" : "bg-yellow-500"
                  }`}
                />
                <span className="text-sm font-medium">
                  {sessions.find((s) => s.id === selectedSession)
                    ?.visitorName || `Session #${selectedSession}`}
                </span>
                <Badge variant="outline" className="text-xs">
                  {transport === "websocket" ? "WS" : "SSE"}
                </Badge>
                {!isConnected && status !== "connecting" && (
                  <button
                    onClick={reconnect}
                    className="text-xs text-primary hover:underline"
                  >
                    {lang === "th" ? "เชื่อมต่อใหม่" : "Reconnect"}
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleAssign(selectedSession)}
                >
                  {lang === "th" ? "รับสาย" : "Assign to me"}
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleClose(selectedSession)}
                >
                  {lang === "th" ? "ปิดสนทนา" : "Close chat"}
                </Button>
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1">
              <div ref={scrollRef} className="flex flex-col gap-2 p-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.role === "agent"
                        ? "justify-end"
                        : msg.role === "system"
                          ? "justify-center"
                          : "justify-start"
                    }`}
                  >
                    {msg.role === "system" ? (
                      <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full flex items-center gap-1">
                        {msg.content.includes("closed") ? (
                          <XCircle className="size-3" />
                        ) : (
                          <CheckCircle2 className="size-3" />
                        )}
                        {msg.content}
                      </span>
                    ) : (
                      <div
                        className={`max-w-[70%] rounded-2xl px-3 py-2 text-sm ${
                          msg.role === "agent"
                            ? "bg-primary text-primary-foreground rounded-br-md"
                            : "bg-muted text-foreground rounded-bl-md"
                        }`}
                      >
                        <p className="break-words">{msg.content}</p>
                        <p
                          className={`text-[10px] mt-1 opacity-70 ${
                            msg.role === "agent" ? "text-right" : ""
                          }`}
                        >
                          {msg.role === "agent" ? "👨‍💼" : "👤"}{" "}
                          {formatTime(msg.createdAt)}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
                {messages.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                    <Clock className="size-8 mb-2 opacity-50" />
                    <p className="text-sm">
                      {lang === "th"
                        ? "รอข้อความจากผู้มาติดต่อ..."
                        : "Waiting for visitor messages..."}
                    </p>
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Reply input */}
            <div className="flex items-center gap-2 border-t border-border p-4">
              <Input
                placeholder={
                  lang === "th"
                    ? "พิมพ์คำตอบ..."
                    : "Type your reply..."
                }
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1"
              />
              <Button
                onClick={handleSend}
                disabled={!input.trim() || !isConnected}
                className="shrink-0"
              >
                <Send className="size-4 mr-1" />
                {lang === "th" ? "ส่ง" : "Send"}
              </Button>
            </div>
          </>
        ) : (
          /* Empty state */
          <div className="flex flex-1 flex-col items-center justify-center text-muted-foreground">
            <MessageCircle className="size-16 mb-4 opacity-30" />
            <p className="text-lg font-medium mb-1">
              {lang === "th"
                ? "เลือกสนทนาเพื่อเริ่มตอบ"
                : "Select a conversation to reply"}
            </p>
            <p className="text-sm">
              {lang === "th"
                ? "สนทนาที่เปิดอยู่จะปรากฏที่นี่"
                : "Open conversations appear here"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
