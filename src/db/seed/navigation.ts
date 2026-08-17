/**
 * OpenITA — Dynamic navigation & pages seed (`refactorCode/schema.md` §1–§2).
 *
 * Seeds a bilingual main-menu tree into `sys_navigation` (mirroring the
 * runtime nav in `src/lib/nav-link.ts`) and one sample Craft.js page into
 * `dynamic_pages` (slug `about`, with both a serialized `layout_nodes` tree
 * and a `content_blocks` fallback).
 *
 * Idempotency: `sys_navigation` has a `serial` PK and no natural unique key,
 * so the module skips seeding when the table already has rows.
 * `dynamic_pages.slug` is unique → `onConflictDoNothing()`.
 */
import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import { dynamicPages, sysNavigation } from "@/db/schema/navigation";
import { pages } from "@/db/schema/pages";
import { mockDynamicPages } from "@/data/mock-data";

/** Bilingual main-menu tree — mirrors `getNavLinks()` in src/lib/nav-link.ts. */
const MAIN_MENU: {
  title: { th: string; en: string };
  internalUrl: string;
  /** Lucide icon key shown in the bottom nav (`nav-icons.ts`). */
  icon?: string;
  children?: { title: { th: string; en: string }; internalUrl: string }[];
}[] = [
  { title: { th: "หน้าแรก", en: "Home" }, internalUrl: "/", icon: "home" },
  {
    title: { th: "บริการ", en: "e-Services" },
    internalUrl: "/eservices",
    icon: "eservices",
  },
  {
    title: { th: "ITA / OIT", en: "ITA / OIT" },
    internalUrl: "/ita-portal",
    icon: "landmark",
    children: [
      {
        title: { th: "ศูนย์ข้อมูลข่าวสาร", en: "Information center" },
        internalUrl: "/ita-portal",
      },
      {
        title: { th: "เอกสารเผยแพร่", en: "Disclosure documents" },
        internalUrl: "/ita",
      },
      {
        title: { th: "ตรวจสอบรายปี", en: "Review by year" },
        internalUrl: "/ita/evaluation",
      },
      {
        title: { th: "รายงานผลการประเมิน", en: "Assessment reports" },
        internalUrl: "/ita-reports",
      },
    ],
  },
  { title: { th: "ข่าวสาร", en: "News" }, internalUrl: "/news", icon: "news" },
  {
    title: { th: "จัดซื้อจัดจ้าง", en: "Procurement" },
    internalUrl: "/e-gp",
    icon: "scale",
  },
  { title: { th: "ติดต่อเรา", en: "Contact" }, internalUrl: "/#contact", icon: "phone" },
];

/**
 * Sample `dynamic_pages` row — the `about` demo page, shared with the demo
 * dataset (`mockDynamicPages` in src/data/mock-data.ts) so demo mode and the
 * seeded database render identically. `layoutNodes` is the serialized
 * Craft.js tree `PageRenderer` hydrates via `<Frame data={serializedState} />`.
 */
const ABOUT_PAGE = mockDynamicPages[0];

/** Seeds the navigation tree (skips when `sys_navigation` already has rows). */
export async function seedNavigation(): Promise<void> {
  const db = getDb();

  const existing = await db
    .select({ id: sysNavigation.id })
    .from(sysNavigation)
    .limit(1);
  if (existing.length > 0) return;

  for (const [index, item] of MAIN_MENU.entries()) {
    const [parent] = await db
      .insert(sysNavigation)
      .values({
        navTitle: item.title,
        icon: item.icon ?? null,
        internalUrl: item.internalUrl,
        sortOrder: index + 1,
      })
      .returning({ id: sysNavigation.id });

    if (item.children && parent) {
      await db.insert(sysNavigation).values(
        item.children.map((child, childIndex) => ({
          parentId: parent.id,
          navTitle: child.title,
          internalUrl: child.internalUrl,
          sortOrder: childIndex + 1,
        })),
      );
    }
  }
}

/**
 * Seeds the sample `about` page (slug unique → `onConflictDoNothing`).
 * Cross-table guard: if an admin already created a Tiptap `pages` row with
 * the same slug, skip seeding — both resolve at the public `[slug]` route
 * and a `dynamic_pages` row would silently shadow the Tiptap page.
 */
export async function seedPages(): Promise<void> {
  const db = getDb();

  const [tiptapTaken] = await db
    .select({ id: pages.id })
    .from(pages)
    .where(eq(pages.slug, ABOUT_PAGE.slug))
    .limit(1);
  if (tiptapTaken) return;

  await db
    .insert(dynamicPages)
    .values({
      slug: ABOUT_PAGE.slug,
      title: ABOUT_PAGE.title,
      metaDescription: ABOUT_PAGE.metaDescription,
      layoutNodes: ABOUT_PAGE.layoutNodes,
      contentBlocks: ABOUT_PAGE.contentBlocks,
      isPublished: true,
    })
    .onConflictDoNothing({ target: dynamicPages.slug });
}
