"use server";

/**
 * OpenITA — Theme settings actions (`refactorCode/theme-settings.md`).
 *
 * `setActiveTheme()` switches the site's active theme by flipping
 * `theme_settings.is_active`: exactly one row is active at a time, and the
 * root layout renders that row's config as CSS variables (see
 * `src/lib/theme-engine.ts` — `themeSettingsToCss`). Admin-guarded (same
 * policy as the other admin actions) and writes a `sys_audit_logs` entry
 * (module `THEME`) so every switch is traceable.
 */
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import { themeSettings } from "@/db/schema/theme-settings";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";
import { logAuditEvent } from "@/lib/audit";

export type ThemeActionResult =
  | { ok: true }
  | { ok: false; error: string };

async function requireAdmin(): Promise<string | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  if (!user || !isAdminRole(user.role)) return null;
  return user.id;
}

/**
 * Activate a named theme (e.g. "default", "night_mode"). Deactivates every
 * other row first, then activates the target — atomically, so the site never
 * sees zero active themes. Returns an error when the key does not exist.
 */
export async function setActiveTheme(
  themeKey: string,
): Promise<ThemeActionResult> {
  try {
    const actorUserId = await requireAdmin();
    if (!actorUserId) {
      return { ok: false, error: "Unauthorized — admin session required" };
    }

    const key = themeKey.trim();
    if (!key) return { ok: false, error: "Invalid theme key" };

    const db = getDb();
    const target = await db
      .select({ id: themeSettings.id })
      .from(themeSettings)
      .where(eq(themeSettings.themeKey, key))
      .limit(1);
    if (target.length === 0) {
      return { ok: false, error: `Theme "${key}" not found` };
    }

    await db.transaction(async (tx) => {
      await tx.update(themeSettings).set({ isActive: false });
      await tx
        .update(themeSettings)
        .set({ isActive: true })
        .where(eq(themeSettings.themeKey, key));
    });

    await logAuditEvent({
      module: "THEME",
      action: "UPDATE",
      entityId: key,
      actorUserId,
      newValues: { isActive: true },
    });

    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    console.error("Failed to set active theme:", error);
    return { ok: false, error: "Database transaction failed" };
  }
}
