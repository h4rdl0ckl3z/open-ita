"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Ban, ShieldCheck, Trash2, Undo2 } from "lucide-react";

import {
  deleteUser,
  setUserRole,
  toggleUserBan,
  type AdminUserRow,
} from "@/app/actions/user-admin-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Dictionary } from "@/i18n/request";

/**
 * Admin user & role management table (`/admin/users`) — superAdmin only
 * (guarded by the admin layout and re-checked inside every server action).
 * Each row shows the account, an inline role dropdown, a ban/status badge
 * and ban + delete actions; every write is audit-logged server-side.
 */
export function AdminUsersTable({
  dict,
  lang,
  initialUsers,
  currentUserId,
}: {
  dict: Dictionary;
  lang: "th" | "en";
  initialUsers: AdminUserRow[];
  currentUserId: string;
}) {
  const t = dict.admin.users;
  const router = useRouter();
  const [rows, setRows] = useState<AdminUserRow[]>(initialUsers);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function setRow(patch: Partial<AdminUserRow>, id: string) {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );
  }

  async function handleRoleChange(row: AdminUserRow, role: string) {
    if (role === row.role) return;
    setBusyId(row.id);
    setError(null);
    const result = await setUserRole(row.id, role);
    setBusyId(null);
    if (result.ok) {
      setRow({ role }, row.id);
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  async function handleBanToggle(row: AdminUserRow) {
    const confirmText = row.banned ? t.unbanConfirm : t.banConfirm;
    if (!window.confirm(confirmText.replace("{name}", row.name))) return;
    setBusyId(row.id);
    setError(null);
    const result = await toggleUserBan(row.id);
    setBusyId(null);
    if (result.ok) {
      setRow({ banned: !row.banned }, row.id);
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  async function handleDelete(row: AdminUserRow) {
    if (!window.confirm(t.deleteConfirm.replace("{name}", row.name))) return;
    setBusyId(row.id);
    setError(null);
    const result = await deleteUser(row.id);
    setBusyId(null);
    if (result.ok) {
      setRows((current) => current.filter((r) => r.id !== row.id));
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  return (
    <div>
      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
        >
          {error}
        </p>
      )}

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          {t.listEmpty}
        </p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  <th className="px-4 py-3">{t.userLabel}</th>
                  <th className="px-4 py-3">{t.roleLabel}</th>
                  <th className="px-4 py-3">{t.statusLabel}</th>
                  <th className="px-4 py-3">{t.joinedLabel}</th>
                  <th className="px-4 py-3 text-right">{t.actionsLabel}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const isSelf = row.id === currentUserId;
                  const busy = busyId === row.id;
                  return (
                    <tr
                      key={row.id}
                      className="border-b border-border last:border-0 hover:bg-muted/20"
                    >
                      {/* Account */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                            {(row.name || row.email || "?").slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground">
                              {row.name || "—"}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {row.email}
                              {row.username ? ` · @${row.username}` : ""}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-4 py-3">
                        <Select
                          value={row.role}
                          disabled={busy || isSelf}
                          onValueChange={(role) => {
                            if (role) handleRoleChange(row, role);
                          }}
                        >
                          <SelectTrigger className="h-8 w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {(["officer", "director", "itaCoordinator", "superAdmin"] as const).map(
                              (role) => (
                                <SelectItem key={role} value={role}>
                                  {t.roles[role]}
                                </SelectItem>
                              ),
                            )}
                          </SelectContent>
                        </Select>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {row.banned ? (
                            <Badge variant="destructive">{t.statusBanned}</Badge>
                          ) : (
                            <Badge variant="default">{t.statusActive}</Badge>
                          )}
                          {row.role === "superAdmin" && (
                            <Badge variant="outline">
                              <ShieldCheck className="mr-1 size-3" aria-hidden />
                              {t.statusSuperAdmin}
                            </Badge>
                          )}
                        </div>
                      </td>

                      {/* Joined */}
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {new Date(row.createdAt).toLocaleDateString(
                          lang === "en" ? "en-US" : "th-TH",
                          { year: "numeric", month: "short", day: "numeric" },
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={busy || isSelf}
                            onClick={() => handleBanToggle(row)}
                          >
                            {row.banned ? (
                              <>
                                <Undo2 className="mr-1.5 size-3.5" aria-hidden />
                                {t.unbanAction}
                              </>
                            ) : (
                              <>
                                <Ban className="mr-1.5 size-3.5" aria-hidden />
                                {t.banAction}
                              </>
                            )}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8 text-muted-foreground hover:text-destructive"
                            disabled={busy || isSelf}
                            aria-label={t.deleteAction}
                            onClick={() => handleDelete(row)}
                          >
                            <Trash2 className="size-4" aria-hidden />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
