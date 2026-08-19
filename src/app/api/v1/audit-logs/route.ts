import { getDb } from "@/db";
import { certificateAuditLogs } from "@/db/schema/eservices";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getDb();
    const result = await db.select().from(certificateAuditLogs);
    return Response.json({ success: true, data: result });
  } catch {
    return Response.json({ success: true, data: [] });
  }
}
