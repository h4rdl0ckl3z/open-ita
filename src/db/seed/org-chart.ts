/**
 * OpenITA — Org chart seed.
 *
 * Seeds the typical อบต. hierarchy (political head → permanent secretary →
 * divisions) as `org_chart_nodes` rows with initial React Flow canvas
 * positions. Needed for ITA O1 (โครงสร้างองค์กร), so it seeds in production
 * too.
 *
 * Idempotent: skips when the table already has rows, so re-running never
 * duplicates the tree (ids are serial).
 */
import { getDb } from "@/db";
import { orgChartNodes } from "@/db/schema";

export async function seedOrgChart(): Promise<void> {
  const db = getDb();

  const existing = await db
    .select({ id: orgChartNodes.id })
    .from(orgChartNodes)
    .limit(1);

  if (existing.length > 0) {
    console.log("Org chart already seeded — skipped.");
    return;
  }

  const ROW_GAP = 120;
  const COL_GAP = 220;

  // Level 1 (x = 0): mayor.
  const rows = [
    { name: "นายกองค์การบริหารส่วนตำบลทุ่งสุขา", role: "ผู้บริหารสูงสุด" },
    // Level 2 (x = COL_GAP): political + civil heads.
    { name: "รองนายกองค์การบริหารส่วนตำบล", role: "ฝ่ายการเมือง" },
    { name: "ปลัดองค์การบริหารส่วนตำบล", role: "หัวหน้าฝ่ายข้าราชการประจำ" },
    // Level 3 (x = COL_GAP * 2): divisions under the permanent secretary.
    { name: "สำนักปลัด อบต.", role: "หัวหน้าสำนักปลัด" },
    { name: "กองคลัง", role: "ผู้อำนวยการกองคลัง" },
    { name: "กองช่าง", role: "ผู้อำนวยการกองช่าง" },
    { name: "กองสาธารณสุขและสิ่งแวดล้อม", role: "ผู้อำนวยการกองสาธารณสุขฯ" },
    { name: "กองการศึกษา", role: "ผู้อำนวยการกองการศึกษา" },
  ];

  // Insert the root first so we know its id for parent references.
  const inserted = await db
    .insert(orgChartNodes)
    .values({ name: { th: rows[0].name, en: "Mayor of Thung Suk Subdistrict Administrative Organization" }, role: { th: rows[0].role, en: "Chief executive" }, positionX: 0, positionY: 0, sortOrder: 0 })
    .returning({ id: orgChartNodes.id });

  const rootId = inserted[0].id;

  const en = {
    1: ["Deputy Mayor", "Political side"],
    2: ["Permanent Secretary of the TSAO", "Head of the permanent staff"],
    3: ["Office of the Permanent Secretary", "Chief of the Secretariat"],
    4: ["Finance Division", "Director of the Finance Division"],
    5: ["Public Works Division", "Director of the Public Works Division"],
    6: ["Public Health & Environment Division", "Director of the Public Health Division"],
    7: ["Education Division", "Director of the Education Division"],
  } as Record<number, [string, string]>;

  // (parentId, columnIndex, level) per row — row 0 is the root itself.
  const parents: Array<[number, number, number]> = [
    [rootId, 1, 1], // deputy mayor
    [rootId, 2, 1], // permanent secretary
    [2, 1, 2], // secretariat
    [2, 2, 2], // finance
    [2, 3, 2], // public works
    [2, 4, 2], // public health
    [2, 5, 2], // education
  ];

  await db.insert(orgChartNodes).values(
    rows.slice(1).map((row, i) => {
      const [parentId, col, level] = parents[i];
      return {
        parentId,
        name: { th: row.name, en: en[i + 1]?.[0] ?? row.name },
        role: { th: row.role, en: en[i + 1]?.[1] ?? row.role },
        // Each level sits one row lower; siblings spread horizontally.
        positionX: col * COL_GAP,
        positionY: level * ROW_GAP,
        sortOrder: col,
      };
    }),
  );

  console.log(`Seeded org chart (${rows.length} nodes).`);
}
