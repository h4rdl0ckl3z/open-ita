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
import { getDb } from "@/db";
import {
  dynamicPages,
  sysNavigation,
  type DynamicBlock,
} from "@/db/schema/navigation";

/** Bilingual main-menu tree — mirrors `getNavLinks()` in src/lib/nav-link.ts. */
const MAIN_MENU: {
  title: { th: string; en: string };
  internalUrl: string;
  children?: { title: { th: string; en: string }; internalUrl: string }[];
}[] = [
  { title: { th: "หน้าแรก", en: "Home" }, internalUrl: "/" },
  {
    title: { th: "บริการ", en: "e-Services" },
    internalUrl: "/eservices",
  },
  {
    title: { th: "ITA / OIT", en: "ITA / OIT" },
    internalUrl: "/ita-portal",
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
        title: { th: "รายงานผลการประเมิน", en: "Assessment reports" },
        internalUrl: "/ita-reports",
      },
    ],
  },
  { title: { th: "ข่าวสาร", en: "News" }, internalUrl: "/news" },
  { title: { th: "จัดซื้อจัดจ้าง", en: "Procurement" }, internalUrl: "/e-gp" },
  { title: { th: "ติดต่อเรา", en: "Contact" }, internalUrl: "/#contact" },
];

/** Sample `dynamic_pages` row — Craft.js layout + block fallback. */
const ABOUT_PAGE = {
  slug: "about",
  title: { th: "เกี่ยวกับองค์กร", en: "About the organization" },
  metaDescription: {
    th: "ข้อมูลหน่วยงาน อบต. ทุ่งสุข",
    en: "Information about Thung Suk Subdistrict Administrative Organization",
  },
  // Serialized Craft.js tree: one ContainerNode nested in ROOT. This is the
  // exact shape `PageRenderer` (`src/components/builder/page-renderer.tsx`)
  // hydrates via `<Frame data={serializedState} />`.
  layoutNodes: JSON.stringify({
    ROOT: {
      type: { resolvedName: "ContainerNode" },
      nodes: ["container-hello"],
      props: {},
      displayName: "Container",
      custom: {},
      hidden: false,
      linkedNodes: {},
      parent: null,
    },
    "container-hello": {
      type: { resolvedName: "ContainerNode" },
      nodes: [],
      props: { padding: "p-8", className: "" },
      displayName: "Container",
      custom: {},
      hidden: false,
      linkedNodes: {},
      parent: "ROOT",
    },
  }),
  contentBlocks: [
    {
      id: "blk-about-text",
      type: "text",
      title: { th: "เกี่ยวกับเรา", en: "About us" },
      content: {
        th: "อบต. ทุ่งสุข เป็นหน่วยงานบริหารราชการส่วนท้องถิ่น มุ่งเน้นความโปร่งใสและการมีส่วนร่วมของประชาชน",
        en: "Thung Suk Subdistrict Administrative Organization is a local government unit focused on transparency and citizen participation.",
      },
      orderIndex: 0,
    },
    {
      id: "blk-about-accordion",
      type: "accordion",
      title: { th: "วิสัยทัศน์", en: "Vision" },
      content: {
        th: "องค์กรปกครองส่วนท้องถิ่นที่มีธรรมาภิบาล บริการประชาชนอย่างทั่วถึง",
        en: "A good-governance local government serving all citizens.",
      },
      orderIndex: 1,
    },
  ] satisfies DynamicBlock[],
};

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

/** Seeds the sample `about` page (slug unique → `onConflictDoNothing`). */
export async function seedPages(): Promise<void> {
  const db = getDb();

  await db
    .insert(dynamicPages)
    .values({
      slug: ABOUT_PAGE.slug,
      title: ABOUT_PAGE.title,
      metaDescription: ABOUT_PAGE.metaDescription,
      layoutNodes: JSON.parse(ABOUT_PAGE.layoutNodes) as Record<
        string,
        unknown
      >,
      contentBlocks: ABOUT_PAGE.contentBlocks,
      isPublished: true,
    })
    .onConflictDoNothing({ target: dynamicPages.slug });
}
