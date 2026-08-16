To manage `webSettings` effectively, it is best to separate general site configurations (such as site name, logos, global SEO, social links, and maintenance mode) from dynamic layout structures (`sysHeaderConfig` / `sysFooterConfig`).

### 1. Database Schema (`schema.ts`)

Here is the Drizzle ORM schema for managing key-value dynamic site settings and global configuration settings.

```typescript
import {
  pgTable,
  serial,
  varchar,
  boolean,
  timestamp,
  jsonb,
  text,
} from "drizzle-orm/pg-core";

export type LocalizedText = {
  th: string;
  en: string;
};

export type SocialLinks = {
  facebook?: string;
  youtube?: string;
  line?: string;
  twitter?: string;
};

// Site Settings Key-Value Configuration Table
export const webSettings = pgTable("web_settings", {
  id: serial("id").primaryKey(),
  siteName: jsonb("site_name").$type<LocalizedText>().notNull(),
  siteDescription: jsonb("site_description").$type<LocalizedText>(),
  logoUrl: varchar("logo_url", { length: 500 }),
  faviconUrl: varchar("favicon_url", { length: 500 }),
  contactEmail: varchar("contact_email", { length: 255 }),
  contactPhone: varchar("contact_phone", { length: 50 }),
  socialLinks: jsonb("social_links").$type<SocialLinks>().default({}),
  isMaintenanceMode: boolean("is_maintenance_mode").default(false).notNull(),
  metaKeywords: jsonb("meta_keywords").$type<{ th: string[]; en: string[] }>(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

```

---

### 2. GET & PUT API Handler (`app/api/web-settings/route.ts`)

This API route lets you fetch current site settings or update them (e.g., from an admin control panel).

```typescript
import { NextResponse } from "next/server";
import { db } from "@/db";
import { webSettings } from "@/db/schema";
import { eq } from "drizzle-orm";

// GET: Retrieve public web settings
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const lang = (searchParams.get("lang") === "en" ? "en" : "th") as "th" | "en";

    const settings = await db.query.webSettings.findFirst();

    if (!settings) {
      return NextResponse.json({ error: "Web settings not initialized" }, { status: 404 });
    }

    return NextResponse.json({
      siteName: settings.siteName[lang] || settings.siteName.th,
      siteDescription: settings.siteDescription ? settings.siteDescription[lang] || settings.siteDescription.th : "",
      logoUrl: settings.logoUrl,
      faviconUrl: settings.faviconUrl,
      contactEmail: settings.contactEmail,
      contactPhone: settings.contactPhone,
      socialLinks: settings.socialLinks,
      isMaintenanceMode: settings.isMaintenanceMode,
      updatedAt: settings.updatedAt,
    });
  } catch (error) {
    console.error("GET webSettings error:", error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

// PUT: Update web settings (Admin only)
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const existing = await db.query.webSettings.findFirst();

    if (existing) {
      const [updated] = await db
        .update(webSettings)
        .set({
          ...body,
          updatedAt: new Date(),
        })
        .where(eq(webSettings.id, existing.id))
        .returning();

      return NextResponse.json(updated);
    } else {
      const [created] = await db.insert(webSettings).values(body).returning();
      return NextResponse.json(created, { status: 201 });
    }
  } catch (error) {
    console.error("PUT webSettings error:", error);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}

```

---

### Key Features

* **Localized Meta Details**: Stores `siteName` and `siteDescription` using `LocalizedText` JSONB structure (`{ th: "...", en: "..." }`).
* **Social & System Flags**: Houses `socialLinks` dynamic objects alongside global flags like `isMaintenanceMode`.
* **Single Row Setup**: Uses `findFirst()` and `upsert` logic to keep site-wide configuration centralized in one table record.