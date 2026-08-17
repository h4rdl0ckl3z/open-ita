"use client"

import { useAuth, useSession } from "@better-auth-ui/react"
import { LayoutDashboard } from "lucide-react"

import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import type { Locale } from "@/i18n/config"

/**
 * Role-gated "Admin" entry for the `UserButton` dropdown.
 *
 * The `UserButton`'s `links` prop only filters by auth state (signed-in vs
 * signed-out), not by role — so this element reads the session itself and
 * renders the admin link only for signed-in users whose role is anything
 * other than the default `"user"` (e.g. `superAdmin` / `officer` /
 * `director` / `itaCoordinator`). Signed-out visitors and plain users get
 * nothing, keeping the public menu clean.
 */
export function AdminUserMenuLink({
  lang,
  label,
}: {
  lang: Locale
  label: string
}) {
  const { authClient, navigate } = useAuth()
  const { data: session } = useSession(authClient)
  // `role` exists at runtime (Better Auth stores it on the user row) but the
  // client session type strips it — same field the server-side
  // `getAdminSession` reads via `auth.api.getSession`.
  const role = (session?.user as { role?: string | null } | undefined)?.role

  // Not signed in, or a regular user — no admin surface.
  if (!role || role === "user") return null

  return (
    <DropdownMenuItem
      onClick={() => navigate({ to: `/${lang}/admin` })}
    >
      <LayoutDashboard className="text-muted-foreground" />
      {label}
    </DropdownMenuItem>
  )
}
