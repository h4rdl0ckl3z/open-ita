"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  Clock,
  MessageCircle,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";

const CHAT_SERVICE_URL =
  process.env.NEXT_PUBLIC_CHAT_SERVICE_URL || "";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface NotificationItem {
  id: string;
  type: "chat" | "approval";
  title: string;
  body?: string;
  timestamp: Date;
  unread: boolean;
}

// ---------------------------------------------------------------------------
// NotificationBell component
// ---------------------------------------------------------------------------

export function NotificationBell({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [open, setOpen] = useState(false);

  const unreadCount = items.filter((n) => n.unread).length;

  // Poll for open chat sessions (admin sees visitor messages)
  const fetchNotifications = useCallback(async () => {
    if (!CHAT_SERVICE_URL) return;

    try {
      const res = await fetch(
        `${CHAT_SERVICE_URL}/api/v1/chat/sessions/open`,
      );
      if (!res.ok) return;

      const data = await res.json();
      if (!data?.success) return;

      const notifications: NotificationItem[] = (data.data || []).map(
        (session: {
          id: number;
          visitorName: string | null;
          visitorId: string;
          unreadCount: number;
          updatedAt: string;
        }) => ({
          id: `chat-${session.id}`,
          type: "chat" as const,
          title: session.visitorName || `Visitor ${session.visitorId.slice(0, 8)}...`,
          body: `${session.unreadCount} ${dict.notifications.newChatMessage.toLowerCase()}`,
          timestamp: new Date(session.updatedAt),
          unread: session.unreadCount > 0,
        }),
      );

      setItems(notifications);
    } catch {
      // Chat-service unavailable — keep existing items
    }
  }, [dict]);

  // Poll every 30s (fetchNotifications uses setState internally — this is a standard data-fetching pattern)
  useEffect(() => {
    const id = setInterval(fetchNotifications, 30_000);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard data-fetching pattern
    fetchNotifications();
    return () => clearInterval(id);
  }, [fetchNotifications]);

  // Mark all as read
  function markAllRead() {
    setItems((prev) =>
      prev.map((n) => ({ ...n, unread: false })),
    );
  }

  // Format relative time
  const formatRelative = useCallback((date: Date, now = Date.now()) => {
    const diff = now - date.getTime();
    const mins = Math.floor(diff / 60_000);
    if (mins < 1) return lang === "th" ? "เมื่อสักครู่" : "Just now";
    if (mins < 60)
      return lang === "th" ? `${mins} นาทีที่แล้ว` : `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24)
      return lang === "th" ? `${hours} ชม. ที่แล้ว` : `${hours}h ago`;
    return lang === "th"
      ? `${Math.floor(hours / 24)} วันที่แล้ว`
      : `${Math.floor(hours / 24)}d ago`;
  }, [lang]);

  // If no chat-service is configured, don't render the bell
  if (!CHAT_SERVICE_URL) return null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            type="button"
            className="relative flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label={`${dict.notifications.title}${unreadCount > 0 ? ` (${unreadCount})` : ""}`}
          />
        }
      >
        <Bell className="size-5" aria-hidden />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </PopoverTrigger>

      <PopoverContent align="end" sideOffset={8} className="w-80 p-0">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h3 className="text-sm font-semibold">{dict.notifications.title}</h3>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <CheckCheck className="size-3.5" aria-hidden />
              {dict.notifications.markAllRead}
            </button>
          )}
        </div>

        {/* Items */}
        <div className="max-h-80 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Bell className="size-8 mb-2 opacity-30" />
              <p className="text-sm">{dict.notifications.empty}</p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className={`flex items-start gap-3 border-b border-border/50 px-4 py-3 transition-colors hover:bg-muted/50 ${
                  item.unread ? "bg-primary/5" : ""
                }`}
              >
                <div
                  className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full ${
                    item.type === "chat"
                      ? "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400"
                      : "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400"
                  }`}
                >
                  {item.type === "chat" ? (
                    <MessageCircle className="size-4" aria-hidden />
                  ) : (
                    <Clock className="size-4" aria-hidden />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium">{item.title}</p>
                    {item.unread && (
                      <span className="size-2 shrink-0 rounded-full bg-primary" />
                    )}
                  </div>
                  {item.body && (
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {item.body}
                    </p>
                  )}
                  <p className="mt-1 text-[10px] text-muted-foreground/70">
                    {formatRelative(item.timestamp)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
