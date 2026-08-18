"use server";

/**
 * OpenITA — Admin user & role management (Better Auth `admin` plugin).
 *
 * Every action requires a `superAdmin` session (RBAC — see
 * src/lib/auth-permissions.ts) and is audit-trailed (`sys_audit_logs`,
 * module `USER_ADMIN`). All writes go through the Better Auth admin plugin
 * endpoints (`auth.api.listUsers/setRole/banUser/unbanUser/removeUser`),
 * which the plugin gates with the same RBAC matrix, so a session can never
 * escalate beyond what `roles.superAdmin` permits.
 */
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { getAdminSession } from "@/lib/auth-guard";
import { isAdminRole, type ItaRole } from "@/lib/auth-permissions";
import type { UserNotificationPrefs } from "@/db/schema/auth-schema";

export type UserAdminResult = { ok: true } | { ok: false; error: string };

/** Roles an admin may assign (excludes the read-only `public` baseline). */
const ASSIGNABLE_ROLES: readonly ItaRole[] = [
  "officer",
  "director",
  "itaCoordinator",
  "superAdmin",
];

/** A row for the admin users table. */
export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  username: string | null;
  role: string;
  banned: boolean;
  banReason: string | null;
  createdAt: Date;
  updatedAt: Date;
  /** Alert channel preferences — null means both channels on. */
  notificationPrefs: UserNotificationPrefs | null;
  /** Staff LINE user id for LINE approver alerts. */
  lineUserId: string | null;
}

async function requireSuperAdmin(): Promise<string | null> {
  const session = await getAdminSession();
  if (!session || !isAdminRole(session.user.role)) return null;
  return session.user.id;
}

/**
 * List users for the admin table (newest first, cap 200). The admin plugin
 * enforces `user:list` server-side, so only superAdmins get rows.
 */
export async function listAdminUsers(): Promise<
  { ok: true; users: AdminUserRow[]; total: number } | { ok: false; error: string }
> {
  const actorUserId = await requireSuperAdmin();
  if (!actorUserId) {
    return { ok: false, error: "Unauthorized — superAdmin session required" };
  }
  try {
    const result = await auth.api.listUsers({
      query: { limit: 200, sortBy: "createdAt", sortDirection: "desc" },
      headers: await headers(),
    });
    // Merge the custom notification columns (not exposed by the admin plugin)
    // from the users table directly.
    const [{ users: usersTable }, { getDb }, { inArray }] = await Promise.all([
      import("@/db/schema/auth-schema"),
      import("@/db"),
      import("drizzle-orm"),
    ]);
    const custom = await getDb()
      .select({
        id: usersTable.id,
        notificationPrefs: usersTable.notificationPrefs,
        lineUserId: usersTable.lineUserId,
      })
      .from(usersTable)
      .where(inArray(usersTable.id, result.users.map((user) => user.id)));
    const customById = new Map(custom.map((row) => [row.id, row]));

    const users: AdminUserRow[] = result.users.map((user) => {
      const extra = customById.get(user.id);
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        username: (user as { username?: string }).username ?? null,
        role: user.role ?? "public",
        banned: !!user.banned,
        banReason: user.banReason ?? null,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        notificationPrefs: extra?.notificationPrefs ?? null,
        lineUserId: extra?.lineUserId ?? null,
      };
    });
    return { ok: true, users, total: result.total };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to list users",
    };
  }
}

/** Resolve one user server-side (id → role/banned) via the admin plugin. */
async function findUser(
  userId: string,
): Promise<{ role: string; banned: boolean } | null> {
  const result = await auth.api.listUsers({
    query: { filterField: "id", filterValue: userId, limit: 1 },
    headers: await headers(),
  });
  const user = result.users[0];
  if (!user) return null;
  return { role: user.role ?? "public", banned: !!user.banned };
}

/**
 * Change a user's role. Guards: superAdmin only; role must be assignable;
 * you cannot change your own role (keeps at least one admin accountable).
 */
export async function setUserRole(
  userId: string,
  role: string,
): Promise<UserAdminResult> {
  const actorUserId = await requireSuperAdmin();
  if (!actorUserId) {
    return { ok: false, error: "Unauthorized — superAdmin session required" };
  }
  if (!ASSIGNABLE_ROLES.includes(role as ItaRole)) {
    return { ok: false, error: `Invalid role: "${role}"` };
  }
  if (userId === actorUserId) {
    return { ok: false, error: "You cannot change your own role" };
  }
  try {
    await auth.api.setRole({
      // The admin plugin narrows `role` to the configured RBAC roles — the
      // ASSIGNABLE_ROLES guard above already validated the value.
      body: { userId, role: role as ItaRole },
      headers: await headers(),
    });
    await logAuditEvent({
      module: "USER_ADMIN",
      action: "UPDATE",
      entityId: userId,
      actorUserId,
      metadata: { role },
    });
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to set role",
    };
  }
}

/**
 * Ban or unban a user. Guards: superAdmin only; you cannot ban yourself; a
 * banned user is unbanned instead; another superAdmin cannot be banned
 * (keeps the org from locking itself out).
 */
export async function toggleUserBan(userId: string): Promise<UserAdminResult> {
  const actorUserId = await requireSuperAdmin();
  if (!actorUserId) {
    return { ok: false, error: "Unauthorized — superAdmin session required" };
  }
  if (userId === actorUserId) {
    return { ok: false, error: "You cannot ban yourself" };
  }
  try {
    const target = await findUser(userId);
    if (!target) return { ok: false, error: "User not found" };

    if (target.banned) {
      await auth.api.unbanUser({ body: { userId }, headers: await headers() });
      await logAuditEvent({
        module: "USER_ADMIN",
        action: "UNBAN",
        entityId: userId,
        actorUserId,
      });
    } else {
      if (target.role === "superAdmin") {
        return { ok: false, error: "Cannot ban another super admin" };
      }
      await auth.api.banUser({ body: { userId }, headers: await headers() });
      await logAuditEvent({
        module: "USER_ADMIN",
        action: "BAN",
        entityId: userId,
        actorUserId,
      });
    }
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Failed to update ban status",
    };
  }
}

/** Delete a user account. Guards: superAdmin only; you cannot delete yourself. */
export async function deleteUser(userId: string): Promise<UserAdminResult> {
  const actorUserId = await requireSuperAdmin();
  if (!actorUserId) {
    return { ok: false, error: "Unauthorized — superAdmin session required" };
  }
  if (userId === actorUserId) {
    return { ok: false, error: "You cannot delete your own account" };
  }
  try {
    await auth.api.removeUser({ body: { userId }, headers: await headers() });
    await logAuditEvent({
      module: "USER_ADMIN",
      action: "DELETE",
      entityId: userId,
      actorUserId,
    });
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to delete user",
    };
  }
}

/**
 * Update a user's alert-channel preferences (email and/or LINE). These drive
 * which channels the e-approval workflow uses when notifying the user about
 * tasks awaiting their role. superAdmin-only, audit-logged.
 */
export async function setUserNotificationPrefs(
  userId: string,
  prefs: { email: boolean; line: boolean },
): Promise<UserAdminResult> {
  const actorUserId = await requireSuperAdmin();
  if (!actorUserId) {
    return { ok: false, error: "Unauthorized — superAdmin session required" };
  }
  const normalized: UserNotificationPrefs = {
    email: Boolean(prefs.email),
    line: Boolean(prefs.line),
  };
  try {
    const [{ users }, { getDb }, { eq }] = await Promise.all([
      import("@/db/schema/auth-schema"),
      import("@/db"),
      import("drizzle-orm"),
    ]);
    await getDb()
      .update(users)
      .set({ notificationPrefs: normalized })
      .where(eq(users.id, userId));
    await logAuditEvent({
      module: "USER_ADMIN",
      action: "UPDATE_NOTIFICATION_PREFS",
      entityId: userId,
      actorUserId,
      metadata: normalized,
    });
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Failed to update notification prefs",
    };
  }
}
