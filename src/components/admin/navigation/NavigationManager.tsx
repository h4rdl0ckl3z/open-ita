"use client";

import { useMemo, useState, useTransition } from "react";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";

import { InternalUrlPicker } from "@/components/admin/InternalUrlPicker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NAV_ICONS, NAV_ICON_KEYS } from "@/lib/nav-icons";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  deleteNavItem,
  moveNavItem,
  saveNavItem,
  type NavActionResult,
} from "@/app/actions/nav-actions";
import { getLocalizedText } from "@/lib/i18n-utils";
import { cn } from "@/lib/utils";
import type { SysNavigationRow } from "@/db/schema/navigation";
import type { InternalUrlOption } from "@/lib/data-service";
import type { Dictionary } from "@/i18n/request";

type FormState = {
  id?: number;
  parentId: number | null;
  titleTh: string;
  titleEn: string;
  icon: string;
  internalUrl: string;
  externalUrl: string;
  target: "_self" | "_blank";
  isActive: boolean;
};

const EMPTY_FORM: FormState = {
  parentId: null,
  titleTh: "",
  titleEn: "",
  icon: "",
  internalUrl: "",
  externalUrl: "",
  target: "_self",
  isActive: true,
};

function toForm(item: SysNavigationRow): FormState {
  return {
    id: item.id,
    parentId: item.parentId,
    titleTh: item.navTitle.th ?? "",
    titleEn: item.navTitle.en ?? "",
    icon: item.icon ?? "",
    internalUrl: item.internalUrl ?? "",
    externalUrl: item.externalUrl ?? "",
    target: item.target === "_blank" ? "_blank" : "_self",
    isActive: item.isActive,
  };
}

/** Live preview of the selected icon key (renders nothing for unknown keys). */
function NavFormIcon({ name }: { name: string }) {
  const Icon = NAV_ICONS[name];
  if (!Icon) return null;
  return <Icon className="size-4" aria-hidden />;
}

/**
 * Admin editor for the DB-backed main menu (`sys_navigation`). Renders the
 * full tree (including hidden items) with per-row reorder / edit / add-child
 * / delete actions; an inline bilingual form creates and updates items. All
 * mutations go through the server actions (nav-actions.ts), which guard,
 * audit and revalidate the public chrome.
 */
export function NavigationManager({
  dict,
  items,
  internalUrlOptions,
}: {
  dict: Dictionary;
  items: SysNavigationRow[];
  /** Searchable internal-URL choices (fixed routes + site pages). */
  internalUrlOptions: InternalUrlOption[];
}) {
  const t = dict.admin.navigation;
  const [form, setForm] = useState<FormState | null>(null);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  // Group children by parent and sort each level by sortOrder.
  const byParent = useMemo(() => {
    const map = new Map<number | null, SysNavigationRow[]>();
    for (const item of items) {
      const key = item.parentId;
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return map;
  }, [items]);

  const run = (action: () => Promise<NavActionResult>, okMessage: string) => {
    startTransition(async () => {
      const result = await action();
      if (result.ok) setMessage({ kind: "ok", text: okMessage });
      else setMessage({ kind: "error", text: result.error });
    });
  };

  const openCreate = (parentId: number | null) => {
    setForm({ ...EMPTY_FORM, parentId });
    setMessage(null);
  };

  const openEdit = (item: SysNavigationRow) => {
    setForm(toForm(item));
    setMessage(null);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form) return;
    run(
      () =>
        saveNavItem({
          id: form.id,
          titleTh: form.titleTh,
          titleEn: form.titleEn,
          icon: form.icon,
          internalUrl: form.internalUrl,
          externalUrl: form.externalUrl,
          target: form.target,
          parentId: form.parentId,
          isActive: form.isActive,
        }),
      t.savedOk,
    );
    // The page re-renders (server action revalidates) — keep the form open
    // only for updates; a fresh create closes so the new row is visible.
    if (!form.id) setForm(null);
  };

  const renderNode = (item: SysNavigationRow, depth: number) => {
    const children = byParent.get(item.id) ?? [];
    const label = getLocalizedText(item.navTitle, "th");
    const ItemIcon = (item.icon && NAV_ICONS[item.icon]) || null;
    return (
      <li key={item.id}>
        <div
          className={cn(
            "flex flex-wrap items-center gap-2 rounded-lg border border-border/70 bg-card px-3 py-2",
            !item.isActive && "opacity-60",
          )}
        >
          <span
            aria-hidden
            className="hidden shrink-0 text-muted-foreground sm:inline"
          >
            {"· ".repeat(depth)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              {ItemIcon && (
                <ItemIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              )}
              <span className="truncate font-medium text-foreground">
                {label}
              </span>
              {getLocalizedText(item.navTitle, "en") && (
                <span className="truncate text-xs text-muted-foreground">
                  {getLocalizedText(item.navTitle, "en")}
                </span>
              )}
            </span>
            <span className="mt-0.5 block truncate text-xs text-muted-foreground">
              {item.externalUrl ? (
                <>
                  <ExternalLink className="mr-1 inline size-3" aria-hidden />
                  {item.externalUrl}
                </>
              ) : (
                item.internalUrl ?? "—"
              )}
            </span>
          </span>

          <Badge variant={item.isActive ? "default" : "outline"}>
            {item.isActive ? t.activeLabel : t.inactiveLabel}
          </Badge>

          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8"
              aria-label={t.moveUp}
              title={t.moveUp}
              disabled={pending}
              onClick={() =>
                run(() => moveNavItem(item.id, "up"), t.movedOk)
              }
            >
              <ChevronUp className="size-4" aria-hidden />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8"
              aria-label={t.moveDown}
              title={t.moveDown}
              disabled={pending}
              onClick={() =>
                run(() => moveNavItem(item.id, "down"), t.movedOk)
              }
            >
              <ChevronDown className="size-4" aria-hidden />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8"
              aria-label={t.newChild}
              title={t.newChild}
              onClick={() => openCreate(item.id)}
            >
              <Plus className="size-4" aria-hidden />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8"
              aria-label={t.editItem}
              title={t.editItem}
              onClick={() => openEdit(item)}
            >
              <Pencil className="size-4" aria-hidden />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 text-destructive hover:text-destructive"
              aria-label={t.deleteItem}
              title={t.deleteItem}
              disabled={pending}
              onClick={() => {
                if (window.confirm(t.deleteConfirm)) {
                  run(() => deleteNavItem(item.id), t.deletedOk);
                }
              }}
            >
              <Trash2 className="size-4" aria-hidden />
            </Button>
          </div>
        </div>

        {children.length > 0 && (
          <ul className="mt-1.5 ml-4 space-y-1.5 border-l border-border/60 pl-3">
            {children.map((child) => renderNode(child, depth + 1))}
          </ul>
        )}
      </li>
    );
  };

  const roots = byParent.get(null) ?? [];

  return (
    <div className="space-y-4">
      {/* Result feedback (inline, mirrors ThemeEditor's pattern) */}
      {message && (
        <p
          role="status"
          className={cn(
            "rounded-lg border px-3 py-2 text-sm",
            message.kind === "ok"
              ? "border-emerald-600/30 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300"
              : "border-destructive/30 bg-destructive/10 text-destructive",
          )}
        >
          {message.text}
        </p>
      )}

      {/* Inline create/edit form */}
      {form && (
        <form
          onSubmit={submit}
          className="rounded-2xl border border-border bg-card p-4 shadow-sm"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="nav-title-th">{t.titleThLabel}</Label>
              <Input
                id="nav-title-th"
                value={form.titleTh}
                placeholder={t.titleThPlaceholder}
                onChange={(event) =>
                  setForm({ ...form, titleTh: event.target.value })
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nav-title-en">{t.titleEnLabel}</Label>
              <Input
                id="nav-title-en"
                value={form.titleEn}
                placeholder={t.titleEnPlaceholder}
                onChange={(event) =>
                  setForm({ ...form, titleEn: event.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nav-icon">{t.iconLabel}</Label>
              <div className="flex items-center gap-2">
                <Select
                  value={form.icon || undefined}
                  onValueChange={(value) =>
                    setForm({ ...form, icon: value ?? "" })
                  }
                >
                  <SelectTrigger id="nav-icon" className="w-full">
                    <SelectValue placeholder={t.iconHint} />
                  </SelectTrigger>
                  <SelectContent>
                    {NAV_ICON_KEYS.map((key) => {
                      const Icon = NAV_ICONS[key];
                      return (
                        <SelectItem key={key} value={key}>
                          <span className="flex items-center gap-2">
                            <Icon className="size-4" aria-hidden />
                            {t.icons[key]}
                          </span>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                {form.icon && NAV_ICONS[form.icon] ? (
                  <span
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background"
                    title={form.icon}
                  >
                    <NavFormIcon name={form.icon} />
                  </span>
                ) : null}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nav-internal-url">{t.internalUrlLabel}</Label>
              <InternalUrlPicker
                id="nav-internal-url"
                value={form.internalUrl}
                onChange={(internalUrl) => setForm({ ...form, internalUrl })}
                options={internalUrlOptions}
                placeholder={t.internalUrlPlaceholder}
                groupLabels={{
                  routes: t.urlGroupRoutes,
                  pages: t.urlGroupPages,
                  dynamic: t.urlGroupDynamic,
                }}
                emptyLabel={t.urlEmpty}
                openLabel={t.openLabel}
                warnUnknown
                unknownLabel={t.urlUnknown}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nav-external-url">{t.externalUrlLabel}</Label>
              <Input
                id="nav-external-url"
                value={form.externalUrl}
                placeholder={t.externalUrlPlaceholder}
                onChange={(event) =>
                  setForm({ ...form, externalUrl: event.target.value })
                }
              />
            </div>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{t.urlHint}</p>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch
                id="nav-active"
                checked={form.isActive}
                onCheckedChange={(checked) =>
                  setForm({ ...form, isActive: checked })
                }
              />
              <Label htmlFor="nav-active" className="font-normal">
                {form.isActive ? t.activeLabel : t.inactiveLabel}
              </Label>
            </div>

            <div className="flex items-center gap-2">
              <Label htmlFor="nav-target" className="font-normal">
                {t.targetLabel}
              </Label>
              <Select
                value={form.target}
                onValueChange={(value) =>
                  setForm({ ...form, target: value as "_self" | "_blank" })
                }
              >
                <SelectTrigger id="nav-target" className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="_self">{t.targetSelf}</SelectItem>
                  <SelectItem value="_blank">{t.targetBlank}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setForm(null)}
              >
                {t.cancelLabel}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? t.savingLabel : t.saveLabel}
              </Button>
            </div>
          </div>
        </form>
      )}

      {/* Tree */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-xl font-bold text-foreground">
          {t.childrenLabel}
        </h2>
        <Button onClick={() => openCreate(null)} disabled={pending}>
          <Plus data-icon="inline-start" aria-hidden />
          {t.newRoot}
        </Button>
      </div>

      {roots.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <p className="text-sm text-muted-foreground">{t.emptyTree}</p>
        </div>
      ) : (
        <ul className="space-y-1.5">{roots.map((node) => renderNode(node, 0))}</ul>
      )}
    </div>
  );
}
