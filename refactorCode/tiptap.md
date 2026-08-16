To store Tiptap rich text editor content inside a PostgreSQL `jsonb` column using Drizzle ORM, you can integrate standard Tiptap JSON output types alongside dynamic localized fields (`LocalizedText`).

---

### 1. Drizzle ORM Schema Definition

Define Tiptap's schema structures using Drizzle ORM's `$type<T>()` parser:

```typescript
import { pgTable, serial, varchar, timestamp, jsonb } from "drizzle-orm/pg-core";
import type { JSONContent } from "@tiptap/core"; // Requires @tiptap/core or @tiptap/react

// Localized plain text schema pattern
export type LocalizedText = {
  th: string;
  en: string;
};

// Localized Tiptap JSON content structure (stores standard Tiptap JSON per language)
export type LocalizedTiptapContent = {
  th: JSONContent;
  en: JSONContent;
};

export const pages = pgTable("pages", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  title: jsonb("title").$type<LocalizedText>().notNull(),
  
  // Tiptap Rich Text Content stored natively as JSONB
  content: jsonb("content").$type<LocalizedTiptapContent>().notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

```

---

### 2. Tiptap JSON Schema Structure

When calling `editor.getJSON()`, Tiptap outputs a hierarchical document node array formatted as follows:

| Field | Type | Description |
| --- | --- | --- |
| **`type`** | `string` | Node type (e.g., `'doc'`, `'paragraph'`, `'heading'`, `'bulletList'`) |
| **`content`** | `JSONContent[]` | Array of child node objects |
| **`attrs`** | `Record<string, any>` | Optional attributes (e.g., `{ level: 1 }` for headings or `{ href: "..." }` for links) |
| **`marks`** | `Array<{ type: string; attrs?: Record<string, any> }>` | Inline styling wrappers (e.g., `bold`, `italic`, `link`) |

#### Example JSONB Payload Stored in Database

```json
{
  "th": {
    "type": "doc",
    "content": [
      {
        "type": "heading",
        "attrs": { "level": 2 },
        "content": [{ "type": "text", "text": "หัวข้อข่าวประชาสัมพันธ์" }]
      },
      {
        "type": "paragraph",
        "content": [{ "type": "text", "text": "เนื้อหารายละเอียดภาษาไทย..." }]
      }
    ]
  },
  "en": {
    "type": "doc",
    "content": [
      {
        "type": "heading",
        "attrs": { "level": 2 },
        "content": [{ "type": "text", "text": "Announcement Title" }]
      },
      {
        "type": "paragraph",
        "content": [{ "type": "text", "text": "English detailed content..." }]
      }
    ]
  }
}

```

---

### 3. Server Action Handler (Next.js)

Save Tiptap JSON output objects directly into PostgreSQL via Drizzle ORM:

```typescript
// app/actions/page-actions.ts
"use server";

import { db } from "@/db";
import { pages, type LocalizedTiptapContent, type LocalizedText } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function savePageContent(
  slug: string,
  title: LocalizedText,
  tiptapContent: LocalizedTiptapContent
) {
  try {
    await db
      .insert(pages)
      .values({
        slug,
        title,
        content: tiptapContent,
      })
      .onConflictDoUpdate({
        target: pages.slug,
        set: {
          title,
          content: tiptapContent,
          updatedAt: new Date(),
        },
      });

    return { success: true };
  } catch (error) {
    console.error("Failed to save Tiptap content:", error);
    return { success: false, error: "Database transaction failed" };
  }
}

```