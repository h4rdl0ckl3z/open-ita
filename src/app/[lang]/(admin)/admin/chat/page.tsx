/**
 * OpenITA — Admin Chat Dashboard.
 *
 * Server component that renders the staff chat management interface.
 * Lists open/waiting sessions with unread counts, and provides a
 * real-time reply panel when a session is selected.
 */
import type { Metadata } from "next";

import { getDictionary, getLocale } from "@/i18n/request";
import { ChatDashboard } from "@/components/admin/ChatDashboard";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLocale();
  const dict = await getDictionary();
  const title = lang === "th" ? "แชท Q&A - ผู้ดูแล" : "Chat Q&A - Admin";
  const description =
    lang === "th"
      ? "จัดการสนทนากับประชาชน"
      : "Manage citizen conversations";
  return { title, description };
}

export default async function ChatAdminPage() {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <div>
          <h1 className="text-xl font-heading font-bold">
            {lang === "th" ? "แชท Q&A" : "Chat Q&A"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {lang === "th"
              ? "จัดการสนทนากับประชาชนแบบเรียลไทม์"
              : "Real-time citizen conversation management"}
          </p>
        </div>
      </div>
      <ChatDashboard dict={dict} lang={lang} />
    </div>
  );
}
