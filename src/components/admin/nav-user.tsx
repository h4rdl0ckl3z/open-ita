"use client"

import { useRouter } from "next/navigation"
import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/admin/sidebar"
import { ChevronsUpDownIcon, LogOutIcon } from "lucide-react"
import { signOut, useSession } from "@/lib/auth-client"
import type { Dictionary } from "@/i18n/request"

/**
 * Signed-in user footer of the admin sidebar (shadcn sidebar-07 NavUser).
 * Avatar shows initials derived from the real session email; when the
 * sidebar is collapsed to its icon rail the button shows a tooltip with the
 * email + role. The dropdown holds the account header and sign-out — the
 * language/theme toggles live in the breadcrumb top bar (AdminTopBarActions).
 *
 * The email comes from the **server session** (passed down from the admin
 * layout) and is only refreshed by the client hook once it resolves — the
 * hook alone is `null` during SSR, which used to make the server render the
 * "A" fallback while the client rendered the real initials (hydration
 * mismatch).
 */
export function NavUser({
  dict,
  userEmail: userEmailProp,
}: {
  dict: Dictionary
  userEmail: string
}) {
  const t = dict.admin.dashboard
  const { data: session } = useSession()
  const { isMobile } = useSidebar()
  const userEmail = session?.user?.email ?? userEmailProp
  const [userPart = "", domainPart = ""] = userEmail.split("@")
  const initials =
    `${userPart[0] ?? ""}${domainPart[0] ?? ""}`.toUpperCase() || "A"

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                tooltip={userEmail ? `${userEmail} · ${t.roleAdmin}` : t.roleAdmin}
                className="aria-expanded:bg-muted"
              />
            }
          >
            <Avatar className="size-7 rounded-full bg-primary/15">
              <AvatarFallback className="bg-primary/15 text-xs font-bold text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">
                {userEmail || t.roleAdmin}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {t.roleAdmin}
              </span>
            </div>
            <ChevronsUpDownIcon className="ml-auto size-4 shrink-0 text-muted-foreground" aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-64"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <Avatar className="size-7 rounded-full bg-primary/15">
                    <AvatarFallback className="bg-primary/15 text-xs font-bold text-primary">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">
                      {userEmail || t.roleAdmin}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {t.roleAdmin}
                    </span>
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <SignOutItem label={dict.admin.login.signOutLabel} />
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

function SignOutItem({ label }: { label: string }) {
  const router = useRouter()
  return (
    <DropdownMenuItem
      onClick={() => {
        void signOut().then(() => router.refresh())
      }}
    >
      <LogOutIcon aria-hidden />
      {label}
    </DropdownMenuItem>
  )
}
