/**
 * OpenITA — Craft.js page templates.
 *
 * Reusable serialized layout trees for the dynamic page builder
 * (`dynamic_pages`). The admin picks one when creating a new page
 * (`/admin/dynamic-pages/new`) and the chosen tree pre-fills the editor's
 * `layout_nodes` — fully editable afterwards like any hand-built layout.
 *
 * Every template uses only node types registered in `builderResolver`
 * (src/components/builder/resolver.ts): ContainerNode / ImageNode / TableNode
 * / WidgetNode, serialized exactly like `mockDynamicPages` — `ROOT` lists its
 * child containers in `nodes`, each container lists its leaf children in
 * `nodes`, and every node carries a `parent` back-reference.
 */
import type { CraftSerializedNodes } from "@/db/schema/navigation";
import type { LocalizedText } from "@/types/open-ita";

type NodeType = "ContainerNode" | "ImageNode" | "TableNode" | "WidgetNode";

type SerializedNode = {
  type: { resolvedName: NodeType };
  nodes: string[];
  props: Record<string, unknown>;
  displayName: string;
  custom: Record<string, unknown>;
  hidden: boolean;
  linkedNodes: Record<string, unknown>;
  parent: string | null;
};

type LeafBlock = {
  id: string;
  type: Exclude<NodeType, "ContainerNode">;
  displayName: string;
  props: Record<string, unknown>;
};

type ContainerBlock = {
  id: string;
  /** Container props (defaults to `{ padding: "p-4", className: "" }`). */
  props?: Record<string, unknown>;
  children?: LeafBlock[];
};

function makeNode(
  type: NodeType,
  displayName: string,
  props: Record<string, unknown>,
  parent: string | null,
  nodes: string[] = [],
): SerializedNode {
  return {
    type: { resolvedName: type },
    nodes,
    props,
    displayName,
    custom: {},
    hidden: false,
    linkedNodes: {},
    parent,
  };
}

/** Build a valid tree: `ROOT` container → child containers → leaf blocks. */
function buildLayout(containers: ContainerBlock[]): CraftSerializedNodes {
  const nodes: Record<string, SerializedNode> = {
    ROOT: makeNode(
      "ContainerNode",
      "Container",
      {},
      null,
      containers.map((container) => container.id),
    ),
  };
  for (const container of containers) {
    const children = container.children ?? [];
    nodes[container.id] = makeNode(
      "ContainerNode",
      "Container",
      container.props ?? { padding: "p-4", className: "" },
      "ROOT",
      children.map((child) => child.id),
    );
    for (const child of children) {
      nodes[child.id] = makeNode(child.type, child.displayName, child.props, container.id);
    }
  }
  return nodes as CraftSerializedNodes;
}

export type CraftPageTemplate = {
  id: string;
  label: LocalizedText;
  description: LocalizedText;
  /** Suggested bilingual page title when the template is applied. */
  suggestedTitle?: LocalizedText;
  layoutNodes: CraftSerializedNodes;
};

/** The empty layout a brand-new page starts with (single blank container). */
export function blankCraftLayout(): CraftSerializedNodes {
  return buildLayout([{ id: "container-blank" }]);
}

/**
 * Template registry — shown on `/admin/dynamic-pages/new`. `blank` mirrors
 * the default empty layout; the others are realistic starting points using
 * every builder node (image, widget, table).
 */
export const CRAFT_PAGE_TEMPLATES: CraftPageTemplate[] = [
  {
    id: "blank",
    label: { th: "หน้าว่าง", en: "Blank page" },
    description: {
      th: "เริ่มต้นด้วยคอนเทนเนอร์ว่าง — วางบล็อกเองได้ทั้งหมด",
      en: "Start with an empty container — build it up yourself",
    },
    layoutNodes: blankCraftLayout(),
  },
  {
    id: "hero",
    label: { th: "หน้าแรกแบบ Landing", en: "Landing / hero page" },
    description: {
      th: "ภาพฮีโร่ + กล่องประกาศ + กล่องติดต่อ เหมาะกับหน้าแรกหรือหน้า Hub",
      en: "Hero image, banner and contact widget — good for a homepage or hub",
    },
    suggestedTitle: { th: "หน้าแรก", en: "Home" },
    layoutNodes: buildLayout([
      {
        id: "container-hero",
        props: { padding: "p-8", className: "" },
        children: [
          {
            id: "image-hero",
            type: "ImageNode",
            displayName: "Image",
            props: { src: "", alt: "ภาพฮีโร่", caption: "", className: "" },
          },
          {
            id: "widget-banner",
            type: "WidgetNode",
            displayName: "Widget",
            props: {
              variant: "banner",
              title: "ยินดีต้อนรับสู่เว็บไซต์หน่วยงาน",
              text: "ศูนย์รวมข้อมูลข่าวสาร บริการ และความโปร่งใสขององค์กร",
              url: "",
              className: "",
            },
          },
        ],
      },
      {
        id: "container-body",
        children: [
          {
            id: "widget-contact",
            type: "WidgetNode",
            displayName: "Widget",
            props: {
              variant: "info",
              title: "ช่องทางติดต่อ",
              text: "โทร 0-1234-5678 · จันทร์–ศุกร์ 08.30–16.30 น.",
              url: "",
              className: "",
            },
          },
        ],
      },
    ]),
  },
  {
    id: "info",
    label: { th: "หน้าข้อมูล / ประกาศ", en: "Information & notices" },
    description: {
      th: "กล่องประกาศ + กล่องเนื้อหาแบบการ์ด เหมาะกับหน้าข้อมูลข่าวสาร",
      en: "A notice box plus content cards — good for an information page",
    },
    suggestedTitle: { th: "ข้อมูลและประกาศ", en: "Information & notices" },
    layoutNodes: buildLayout([
      {
        id: "container-lead",
        children: [
          {
            id: "widget-notice",
            type: "WidgetNode",
            displayName: "Widget",
            props: {
              variant: "notice",
              title: "ประกาศ",
              text: "แจ้งเตือนหรือประกาศสำคัญของหน่วยงาน — วางเนื้อหาหรือลิงก์ได้ที่นี่",
              url: "",
              className: "",
            },
          },
        ],
      },
      {
        id: "container-cards",
        children: [
          {
            id: "widget-card-1",
            type: "WidgetNode",
            displayName: "Widget",
            props: {
              variant: "info",
              title: "หัวข้อที่ 1",
              text: "รายละเอียดของหัวข้อแรก…",
              url: "",
              className: "",
            },
          },
          {
            id: "widget-card-2",
            type: "WidgetNode",
            displayName: "Widget",
            props: {
              variant: "info",
              title: "หัวข้อที่ 2",
              text: "รายละเอียดของหัวข้อที่สอง…",
              url: "",
              className: "",
            },
          },
        ],
      },
    ]),
  },
  {
    id: "data",
    label: { th: "ตารางข้อมูล / คู่มือ", en: "Data table / manual" },
    description: {
      th: "ตารางข้อมูลพร้อมหมายเหตุ เหมาะกับคู่มือบริการหรืออัตราค่าธรรมเนียม",
      en: "A data table with a note — good for service manuals or fee schedules",
    },
    suggestedTitle: { th: "ข้อมูลและอัตราค่าธรรมเนียม", en: "Data & fee schedule" },
    layoutNodes: buildLayout([
      {
        id: "container-table",
        children: [
          {
            id: "table-fees",
            type: "TableNode",
            displayName: "Table",
            props: {
              rows: [
                ["บริการ", "ค่าธรรมเนียม", "ระยะเวลา"],
                ["ขอหนังสือรับรอง", "ไม่มีค่าธรรมเนียม", "15 วันทำการ"],
                ["ใบอนุญาตประกอบกิจการ", "ตามข้อบัญญัติ", "30 วันทำการ"],
              ],
              caption: "อัตราค่าธรรมเนียมตัวอย่าง",
              className: "",
            },
          },
        ],
      },
      {
        id: "container-note",
        children: [
          {
            id: "widget-note",
            type: "WidgetNode",
            displayName: "Widget",
            props: {
              variant: "info",
              title: "หมายเหตุ",
              text: "ข้อมูลตัวอย่าง — แก้ไขได้จากตัวแก้ไขหน้าเว็บ",
              url: "",
              className: "",
            },
          },
        ],
      },
    ]),
  },
];

/** One template by id (falls back to `blank`). */
export function getCraftPageTemplate(id: string): CraftPageTemplate {
  return CRAFT_PAGE_TEMPLATES.find((template) => template.id === id) ?? CRAFT_PAGE_TEMPLATES[0];
}
