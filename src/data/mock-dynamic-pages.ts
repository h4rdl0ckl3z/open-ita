/**
 * OpenITA — Mock Dynamic Pages (Craft.js layout blocks).
 * ⚠️ Do NOT import this file directly into UI components or pages.
 * Always go through `src/lib/data-service.ts`.
 */

import type { DynamicBlock } from "@/db/schema/navigation";

export const mockDynamicPages = [
  {
    slug: "about",
    title: { th: "เกี่ยวกับองค์กร", en: "About the organization" },
    metaDescription: {
      th: "ข้อมูลหน่วยงาน อบต. ทุ่งสุข",
      en: "Information about Thung Suk Subdistrict Administrative Organization",
    },
    layoutNodes: {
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
    },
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
    isPublished: true,
  },
];
