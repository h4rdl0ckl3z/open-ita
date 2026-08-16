Here is the complete reference implementation for **`EXAMPLE_CODE.md`**, serving as the synchronized code standard and blueprint for the OpenITA Next.js platform.

---

# OpenITA — Code Examples & Reference Implementation (`EXAMPLE_CODE.md`)

This guide contains complete code examples for database setup, Better Auth integration, Craft.js builder components, and dynamic ITA/OIT content loading.

---

## 1. Database Client & Better Auth Setup

### `src/db/index.ts` — Drizzle ORM Database Connection

```typescript
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL!;

// Client for queries
const client = postgres(connectionString);
export const db = drizzle(client, { schema });

```

### `src/lib/auth.ts` — Server Auth Configuration

```typescript
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
  emailAndPassword: {
    enabled: true,
  },
});

```

### `src/app/api/auth/[...all]/route.ts` — Auth Route Handler

```typescript
import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { GET, POST } = toNextJsHandler(auth);

```

### `src/lib/auth-client.ts` — Client SDK

```typescript
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
});

```

---

## 2. Multi-Language Helper (`src/lib/i18n-utils.ts`)

```typescript
export type LocalizedText = {
  th: string;
  en: string;
};

export function getLocalizedText(
  textObj?: LocalizedText | string | null,
  lang: string = "th"
): string {
  if (!textObj) return "";
  if (typeof textObj === "string") return textObj;

  const currentLang = lang === "en" ? "en" : "th";
  return textObj[currentLang] || textObj.th || "";
}

```

---

## 3. Querying Localized OIT Tree Data

```typescript
import { db } from "@/db";
import { itaItems } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getLocalizedText } from "@/lib/i18n-utils";

export async function getItaTreeData(year: number, lang: "th" | "en" = "th") {
  const data = await db.query.itaItems.findMany({
    with: {
      contents: {
        where: (content, { eq }) => eq(content.fiscalYear, year),
      },
    },
  });

  return data.map((item) => {
    const activeContent = item.contents[0];

    return {
      code: item.code, // e.g. "O1"
      title: getLocalizedText(item.title, lang),
      description: getLocalizedText(item.description, lang),
      isCompleted: activeContent?.isCompleted ?? false,
      blocks: activeContent?.blocks ?? [],
    };
  });
}

```

---

## 4. Craft.js Visual Builder Components

### `components/builder/nodes/container-node.tsx`

```tsx
"use client";

import { useNode } from "@craftjs/core";
import { ReactNode } from "react";

interface ContainerNodeProps {
  children?: ReactNode;
  className?: string;
  padding?: string;
}

export function ContainerNode({
  children,
  className = "",
  padding = "p-4",
}: ContainerNodeProps) {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <div
      ref={(ref) => {
        if (ref) connect(drag(ref));
      }}
      className={`min-h-[50px] border border-dashed border-muted-foreground/30 ${padding} ${className}`}
    >
      {children}
    </div>
  );
}

ContainerNode.craft = {
  displayName: "Container",
  props: {
    padding: "p-4",
    className: "",
  },
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
};

```

### `components/builder/page-renderer.tsx` (Read-Only Public Engine)

```tsx
"use client";

import { Editor, Frame } from "@craftjs/core";
import { ContainerNode } from "./nodes/container-node";

const resolver = {
  ContainerNode,
};

interface PageRendererProps {
  serializedState: string;
}

export function PageRenderer({ serializedState }: PageRendererProps) {
  return (
    <Editor resolver={resolver} enabled={false}>
      <Frame data={serializedState} />
    </Editor>
  );
}

```