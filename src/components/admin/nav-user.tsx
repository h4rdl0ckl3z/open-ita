"use client";

import { useRouter } from "next/navigation";
import { ChevronsUpDown, LogOut } from "lucide-react";

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/admin/sidebar";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut, useSession } from "@/lib/auth-client";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";

/**
 * Signed-in user footer of the admin sidebar (shadcn `sidebar-07` NavUser).
 * Avatar shows initials derived from the real session email; when the
 * sidebar is collapsed to its icon rail the button shows a tooltip with the
 * email + role. The dropdown holds the account header, the Thai/English
 * language switcher and sign-out.
 */
export function NavUser({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const t = dict.admin.dashboard;
  const { data: session } = useSession();
  const { isMobile } = useSidebar();
  const userEmail = session?.user?.email ?? "";
  const [userPart = "", domainPart = ""] = userEmail.split("@");
  const initials =
    `${userPart[0] ?? ""}${domainPart[0] ?? ""}`.toUpperCase() || "A";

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
            <ChevronsUpDown className="ml-auto size-4 shrink-0 text-muted-foreground" aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-64"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="font-normal">
                <p className="truncate text-sm font-medium text-foreground">
                  {userEmail || t.roleAdmin}
                </p>
                <p className="text-xs text-muted-foreground">{t.roleAdmin}</p>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <div className="px-2 py-1.5">
              <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                {dict.language.label}
              </p>
              <LanguageSwitcher currentLang={lang} dict={dict} />
            </div>
            <div className="flex items-center justify-between gap-3 px-2 py-1.5">
              <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                {dict.theme.label}
              </p>
              <ThemeToggle dict={dict} variant="default" />
            </div>
            <DropdownMenuSeparator />
            <SignOutItem label={dict.admin.login.signOutLabel} />
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

function SignOutItem({ label }: { label: string }) {
  const router = useRouter();
  return (
    <DropdownMenuItem
      onClick={() => {
        void signOut().then(() => router.refresh());
      }}
    >
      <LogOut aria-hidden />
      {label}
    </DropdownMenuItem>
  );
}
