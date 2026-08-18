"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Minimize2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  createChatSession,
  sendChatMessage,
  getChatMessages,
} from "@/app/actions/chat-actions";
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

// ---------------------------------------------------------------------------
// Visitor ID management (anonymous UUID stored in localStorage)
// ---------------------------------------------------------------------------
function getVisitorId(): string {
  if (typeof window === "undefined") return "";
  const key = "open-ita:chat-visitor-id";
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}

// ---------------------------------------------------------------------------
// ChatWidget component
// ---------------------------------------------------------------------------
interface ChatWidgetProps {
  /** Optional dict for i18n — falls back to hardcoded Thai/English. */
  dict?: {
    chatTitle?: string;
    chatPlaceholder?: string;
    chatSend?: string;
    chatOpen?: string;
    chatClose?: string;
    chatNamePrompt?: string;
    chatNamePlaceholder?: string;
    chatEmailPlaceholder?: string;
    chatStart?: string;
  };
}

export function ChatWidget({ dict }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [visitorId, setVisitorId] = useState("");
  const [messages, setMessages] = useState<ChatMessageRow[]>([]);
  const [input, setInput] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [showNameForm, setShowNameForm] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const eventSourceRef = useRef<EventSource | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Labels with fallbacks
  const labels = {
    title: dict?.chatTitle ?? "แชทกับเรา",
    placeholder: dict?.chatPlaceholder ?? "พิมพ์ข้อความ...",
    send: dict?.chatSend ?? "ส่ง",
    open: dict?.chatOpen ?? "เปิดแชท",
    close: dict?.chatClose ?? "ปิด",
    namePrompt: dict?.chatNamePrompt ?? "กรอกข้อมูลเพื่อเริ่มสนทนา",
    namePlaceholder: dict?.chatNamePlaceholder ?? "ชื่อ (ไม่บังคับ)",
    emailPlaceholder: dict?.chatEmailPlaceholder ?? "อีเมล (ไม่บังคับ)",
    start: dict?.chatStart ?? "เริ่มสนทนา",
  };

  // Initialize visitor ID on mount
  useEffect(() => {
    setVisitorId(getVisitorId());
  }, []);

  // Listen for the Q&A FAB custom event (from FloatingActions)
  useEffect(() => {
    function handleOpenChat() {
      setIsOpen(true);
    }
    window.addEventListener("open-ita:open-chat", handleOpenChat);
    return () => window.removeEventListener("open-ita:open-chat", handleOpenChat);
  }, []);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Connect SSE when session is active
  useEffect(() => {
    if (!sessionId || !isOpen) return;

    const es = new EventSource(`/api/chat/events?sessionId=${sessionId}`);
    eventSourceRef.current = es;

    es.addEventListener("message", (event) => {
      try {
        const msg = JSON.parse(event.data);
        setMessages((prev) => {
          // Deduplicate by id
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, { ...msg, createdAt: new Date(msg.createdAt) }];
        });
      } catch {
        // malformed event
      }
    });

    es.addEventListener("connected", () => setIsConnected(true));
    es.addEventListener("error", () => setIsConnected(false));

    return () => {
      es.close();
      eventSourceRef.current = null;
      setIsConnected(false);
    };
  }, [sessionId, isOpen]);

  // Start a new chat session
  const handleStartChat = useCallback(async () => {
    const vid = visitorId || getVisitorId();
    setVisitorId(vid);

    const session = await createChatSession({
      visitorId: vid,
      visitorName: name || undefined,
      visitorEmail: email || undefined,
      pageUrl: window.location.href,
      metadata: {
        userAgent: navigator.userAgent,
        locale: navigator.language,
      },
    });

    if (session) {
      setSessionId(session.id);
      setShowNameForm(false);

      // Load any existing messages
      const existing = await getChatMessages({ sessionId: session.id });
      setMessages(existing);
    }
  }, [visitorId, name, email]);

  // Send a message
  const handleSend = useCallback(async () => {
    if (!input.trim() || !sessionId) return;

    const content = input.trim();
    setInput("");

    const msg = await sendChatMessage({
      sessionId,
      role: "visitor",
      content,
    });

    if (msg) {
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    }
  }, [input, sessionId]);

  // Handle Enter key
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Format time
  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="fixed bottom-20 right-4 z-50 sm:bottom-6 sm:right-6">
      {/* Chat bubble toggle */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 bg-primary text-primary-foreground"
          size="icon"
          aria-label={labels.open}
        >
          <MessageCircle className="size-6" />
        </Button>
      )}

      {/* Chat window */}
      {isOpen && (
        <div className="flex w-[340px] sm:w-[380px] flex-col rounded-2xl border border-border bg-background shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between bg-primary px-4 py-3 text-primary-foreground">
            <div className="flex items-center gap-2">
              <MessageCircle className="size-5" />
              <span className="font-medium text-sm">{labels.title}</span>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-primary-foreground hover:bg-primary-foreground/20"
                onClick={() => setIsOpen(false)}
                aria-label={labels.close}
              >
                <Minimize2 className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-primary-foreground hover:bg-primary-foreground/20"
                onClick={() => setIsOpen(false)}
                aria-label={labels.close}
              >
                <X className="size-4" />
              </Button>
            </div>
          </div>

          {/* Connection indicator */}
          {sessionId && (
            <div className="flex items-center gap-1.5 px-4 py-1 text-xs text-muted-foreground border-b border-border">
              <span
                className={`size-1.5 rounded-full ${
                  isConnected ? "bg-green-500" : "bg-yellow-500"
                }`}
              />
              {isConnected ? "เชื่อมต่อแล้ว" : "กำลังเชื่อมต่อ..."}
            </div>
          )}

          {/* Name form (first visit) */}
          {showNameForm && !sessionId && (
            <div className="flex flex-col gap-3 p-4">
              <p className="text-sm text-muted-foreground text-center">
                {labels.namePrompt}
              </p>
              <Input
                placeholder={labels.namePlaceholder}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="text-sm"
              />
              <Input
                placeholder={labels.emailPlaceholder}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="text-sm"
              />
              <Button onClick={handleStartChat} className="w-full">
                {labels.start}
              </Button>
            </div>
          )}

          {/* Messages area */}
          {sessionId && (
            <>
              <ScrollArea className="flex-1 h-[300px]">
                <div ref={scrollRef} className="flex flex-col gap-2 p-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${
                        msg.role === "visitor"
                          ? "justify-end"
                          : msg.role === "system"
                            ? "justify-center"
                            : "justify-start"
                      }`}
                    >
                      {msg.role === "system" ? (
                        <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full">
                          {msg.content}
                        </span>
                      ) : (
                        <div
                          className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                            msg.role === "visitor"
                              ? "bg-primary text-primary-foreground rounded-br-md"
                              : "bg-muted text-foreground rounded-bl-md"
                          }`}
                        >
                          <p className="break-words">{msg.content}</p>
                          <p
                            className={`text-[10px] mt-1 opacity-70 ${
                              msg.role === "visitor" ? "text-right" : ""
                            }`}
                          >
                            {formatTime(msg.createdAt)}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                  {messages.length === 0 && (
                    <p className="text-center text-sm text-muted-foreground py-8">
                      เริ่มสนทนาได้เลย...
                    </p>
                  )}
                </div>
              </ScrollArea>

              {/* Input area */}
              <div className="flex items-center gap-2 border-t border-border p-3">
                <Input
                  placeholder={labels.placeholder}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="flex-1 text-sm"
                  disabled={!isConnected}
                />
                <Button
                  size="icon"
                  onClick={handleSend}
                  disabled={!input.trim() || !isConnected}
                  className="shrink-0 size-9"
                >
                  <Send className="size-4" />
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
