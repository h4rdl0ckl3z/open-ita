/**
 * OpenITA — RBAC access control (plan: docs/en/ita-indicators-plan.md §7).
 *
 * Defines the resource statements, the four internal roles
 * (officer / director / itaCoordinator / superAdmin — `public` exists for the
 * read-only baseline) and the pure helpers server actions use to enforce
 * permission + department scope.
 *
 * The `ac`/`roles` objects are also passed to the Better Auth `admin` plugin
 * (`src/lib/auth.ts`), which uses them to gate its own endpoints (listUsers,
 * setRole, …). This module deliberately has no DB or request imports so the
 * checks stay trivially testable.
 */
import {
  createAccessControl,
  type Role,
} from "better-auth/plugins/access";

/**
 * Resource/action statements that make up the RBAC matrix. Add a resource or
 * an action here and extend the roles below — the plugin types will enforce
 * that every role only references real statements.
 */
const statement = {
  itaDocument: [
    "create",
    "read",
    "update",
    "delete",
    "approve",
    "publish",
    "archive",
  ],
  // e-approval workflow (refactorCode/schema.md §4) — document lifecycle is
  // submit → per-step approve/reject → approved/rejected/canceled. Step-level
  // role binding additionally comes from `approval_template_steps`.
  approval: [
    "create",
    "read",
    "update",
    "submit",
    "approve",
    "reject",
    "cancel",
  ],
  auditLog: ["read", "export"],
  // The Better Auth admin plugin's own statements — the roles below also
  // gate its endpoints (listUsers, setRole, banUser, …), so the same matrix
  // drives both the plugin and our ITA server actions.
  user: [
    "create",
    "get",
    "list",
    "update",
    "delete",
    "ban",
    "set-role",
    "set-email",
    "set-password",
    "impersonate",
    "impersonate-admins",
  ],
  session: ["list", "revoke"],
} as const;

/** Access-control instance — `newRole()` validates role statements against it. */
export const ac = createAccessControl(statement);

/**
 * The role → statements matrix (plan §7.1 / §7.2). Wired into the admin
 * plugin via `admin({ ac, roles, ... })` — never edit it in two places.
 */
export const roles = {
  /** Read-only baseline — approved documents on the public site. */
  public: ac.newRole({ itaDocument: ["read"] }),
  /** Department officer — drafts and edits their own division's documents. */
  officer: ac.newRole({
    itaDocument: ["create", "read", "update"],
    approval: ["create", "read", "update", "submit"],
  }),
  /** Division head — everything an officer can do, plus approve/publish. */
  director: ac.newRole({
    itaDocument: ["create", "read", "update", "approve", "publish"],
    approval: ["create", "read", "update", "submit", "approve", "reject"],
    auditLog: ["read"],
  }),
  /** Whole-org ITA lead — can approve/publish/archive any division's work. */
  itaCoordinator: ac.newRole({
    itaDocument: [
      "create",
      "read",
      "update",
      "approve",
      "publish",
      "archive",
    ],
    approval: [
      "create",
      "read",
      "update",
      "submit",
      "approve",
      "reject",
      "cancel",
    ],
    auditLog: ["read", "export"],
  }),
  /** IT administration — full document access plus user management. */
  superAdmin: ac.newRole({
    itaDocument: [
      "create",
      "read",
      "update",
      "delete",
      "approve",
      "publish",
      "archive",
    ],
    approval: [
      "create",
      "read",
      "update",
      "submit",
      "approve",
      "reject",
      "cancel",
    ],
    auditLog: ["read", "export"],
    user: [
      "create",
      "get",
      "list",
      "update",
      "delete",
      "ban",
      "set-role",
      "set-email",
      "set-password",
      "impersonate",
    ],
    session: ["list", "revoke"],
  }),
} as const;

/** The role names known to the system. */
export type ItaRole = keyof typeof roles;

/** Roles allowed to administer the site (admin editors, user management). */
export const ADMIN_ROLES: readonly ItaRole[] = ["superAdmin"];

/**
 * Roles that act on every department's documents (no department scope).
 * Everyone else is limited to their own division (`users.department_id`).
 */
export const GLOBAL_ITA_ROLES: readonly ItaRole[] = [
  "superAdmin",
  "itaCoordinator",
];

export function isAdminRole(
  role: string | null | undefined,
): role is (typeof ADMIN_ROLES)[number] {
  return ADMIN_ROLES.includes(role as ItaRole);
}

/**
 * Server-side permission check. Better Auth 1.6.27 has no
 * `auth.api.hasPermission` endpoint — the admin plugin evaluates the same
 * `roles` map internally, so we call the role's `authorize()` directly.
 */
export function can(
  role: string | null | undefined,
  permission: Record<string, readonly string[]>,
): boolean {
  if (!role) return false;
  const entry = (roles as Record<string, Role>)[role];
  if (!entry) return false;
  return entry.authorize(permission).success;
}

/**
 * Department-scope check for an ITA workflow action: global roles pass
 * through, everyone else may only act on documents of their own division.
 * A `null` document department is out of scope for non-global roles.
 */
export function canActOnDepartment(
  role: string | null | undefined,
  userDepartmentId: string | null | undefined,
  documentDepartmentId: string | null | undefined,
): boolean {
  if (!role) return false;
  if (GLOBAL_ITA_ROLES.includes(role as ItaRole)) return true;
  return (
    userDepartmentId !== null &&
    userDepartmentId !== undefined &&
    userDepartmentId === documentDepartmentId
  );
}
