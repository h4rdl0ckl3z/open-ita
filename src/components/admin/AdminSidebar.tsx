"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import {
  BookOpenText,
  FolderOpen,
  LayoutDashboard,
  LayoutTemplate,
  Menu,
  Palette,
  Settings2,
} from "lucide-react";

import { AdminSignOut } from "@/components/auth/AdminSignOut";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

/**
 * Admin section sidebar. A persistent vertical nav on desktop (hidden below
 * `lg`) and a hamburger-triggered Sheet on mobile. Highlights the current
 * tool via `usePathname` (e.g. `/th/admin/pages/new` stays highlighted on
 * "หน้าเนื้อหา (Tiptap)"). Mounted by the server admin layout
 * (src/app/[lang]/(admin)/admin/layout.tsx).
 */
export function AdminSidebar({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const t = dict.admin.dashboard;
  const base = `/${lang}/admin`;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const navItems = useMemo(
    () => [
      { href: `${base}/pages`, label: t.toolPages, icon: BookOpenText },
      {
        href: `${base}/ita-years`,
        label: t.toolItaYears,
        icon: FolderOpen,
      },
      {
        href: `${base}/eservices`,
        label: t.toolEServices,
        icon: LayoutTemplate,
      },
      { href: `${base}/theme`, label: t.toolTheme, icon: Palette },
      { href: `${base}/settings`, label: t.toolSettings, icon: Settings2 },
    ],
    [base, t],
  );

  const isActive = (href: string) => {
    if (href === base) return pathname === href || pathname === `${href}/`;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navList = (
    <nav aria-label={t.tools} className="flex flex-col gap-1">
      <Link
        href={base}
        onClick={() => setOpen(false)}
        className={cn(
          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
          isActive(base)
            ? "bg-primary/10 text-primary"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
        )}
      >
        <LayoutDashboard className="size-4 shrink-0" aria-hidden />
        {t.title}
      </Link>
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setOpen(false)}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
            isActive(item.href)
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <item.icon className="size-4 shrink-0" aria-hidden />
          {item.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <>
      {/* Mobile top bar (lg:hidden) */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 lg:hidden">
        <div className="flex h-14 items-center gap-2 px-4">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" />}>
              <Menu className="size-5" aria-hidden />
              <span className="sr-only">{t.tools}</span>
            </SheetTrigger>
            <SheetContent side="left" className="gap-2 p-4">
              <SheetTitle className="px-3 pt-2 font-heading text-sm font-bold text-foreground">
                {t.title}
              </SheetTitle>
              {navList}
            </SheetContent>
          </Sheet>
          <Link
            href={base}
            className="flex items-center gap-2 font-heading text-sm font-bold text-foreground transition-colors hover:text-primary"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LayoutDashboard className="size-4" aria-hidden />
            </span>
            <span className="truncate">{t.title}</span>
          </Link>
          <span className="ml-auto" />
          <AdminSignOut dict={dict} compact />
        </div>
      </header>

      {/* Desktop sidebar (hidden below lg) */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border bg-background lg:flex">
        <Link
          href={base}
          className="flex items-center gap-3 border-b border-border px-5 py-4 font-heading text-sm font-bold text-foreground transition-colors hover:text-primary"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <LayoutDashboard className="size-4" aria-hidden />
          </span>
          <span className="truncate">{t.title}</span>
        </Link>
        <div className="flex-1 overflow-y-auto px-3 py-4">{navList}</div>
        <div className="border-t border-border px-3 py-3">
          <AdminSignOut dict={dict} compact />
        </div>
      </aside>
    </>
  );
}
