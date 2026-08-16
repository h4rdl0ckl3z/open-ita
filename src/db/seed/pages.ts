/**
 * OpenITA — Tiptap pages seed (`refactorCode/tiptap.md`).
 *
 * Seeds one example page demonstrating the bilingual Tiptap JSONB payload
 * (`LocalizedTiptapContent`) — the same `editor.getJSON()` shape the
 * `/admin` page editor produces and `savePageContent()` persists. Idempotent:
 * `onConflictDoNothing` on the unique `slug` keeps existing rows (including
 * any edited in production) untouched.
 *
 * Slug is `about-org` (not `about`) — `dynamic_pages` already seeds a
 * Craft.js page under `about`, and the `[slug]` route resolves `dynamic_pages`
 * first, so a Tiptap row sharing that slug would never render publicly.
 */
import { getDb } from "@/db";
import { pages } from "@/db/schema/pages";
import type { LocalizedTiptapContent } from "@/db/schema/pages";
import type { LocalizedText } from "@/types/open-ita";

/** Example bilingual Tiptap body for the seeded "about" page. */
const exampleContent: LocalizedTiptapContent = {
  th: {
    type: "doc",
    content: [
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: "หัวข้อข่าวประชาสัมพันธ์" }],
      },
      {
        type: "paragraph",
        content: [
          {
            type: "text",
            text: "เนื้อหารายละเอียดภาษาไทย...",
          },
        ],
      },
    ],
  },
  en: {
    type: "doc",
    content: [
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: "Announcement Title" }],
      },
      {
        type: "paragraph",
        content: [
          { type: "text", text: "English detailed content..." },
        ],
      },
    ],
  },
};

const title: LocalizedText = {
  th: "เกี่ยวกับองค์กร",
  en: "About the organization",
};

/** Seeds the example Tiptap page (no-op when the slug already exists). */
export async function seedTiptapPages(): Promise<void> {
  const db = getDb();
  await db
    .insert(pages)
    .values({ slug: "about-org", title, content: exampleContent })
    .onConflictDoNothing({ target: pages.slug });
}
