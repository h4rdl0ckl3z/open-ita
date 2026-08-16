"use client";

/**
 * Searchable internal-URL picker used by the admin editors (ITA year
 * disclosures, navigation manager, e-services). Offers the fixed site
 * routes plus the Tiptap / Craft.js page slugs grouped by source; the field
 * stays a free-form input, so typing a URL that matches nothing and
 * pressing Enter (or leaving the field) commits it as-is — internal links
 * are not limited to known pages.
 *
 * Built on the Base UI Combobox's grouped-items API: the Root receives the
 * groups (`[{ label, items }]`) and `ComboboxList`'s function child receives
 * each *filtered* group, which is rendered with `ComboboxGroup` +
 * `ComboboxCollection` — so the framework drives filtering, keyboard
 * navigation, highlighting and the empty state. A custom `filter` makes
 * Thai labels searchable while the input itself displays the raw URL.
 *
 * An "open" button next to the field opens the current URL in a new tab for
 * a quick check before saving. When `warnUnknown` is set, a warning badge
 * appears under the field if the value isn't a known route or page.
 */
import { useMemo } from "react";
import { ExternalLink, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from "@/components/ui/combobox";
import type { InternalUrlOption } from "@/lib/data-service";

const GROUP_ORDER: InternalUrlOption["group"][] = [
  "routes",
  "pages",
  "dynamic",
];

/**
 * URL patterns that resolve through dynamic routes (not page tables), so
 * they are treated as known even though no `pages`/`dynamic_pages` row
 * matches them: `/ita/O1`–`/ita/O41`, `/ita/evaluation/[year]`, and the
 * news / e-service / e-GP detail pages.
 */
const KNOWN_DYNAMIC_PATTERNS = [
  /^\/ita\/o\d{1,2}$/i,
  /^\/ita\/evaluation\/\d{4}$/,
  /^\/news\/[^/]+$/,
  /^\/eservices\/[^/]+$/,
  /^\/e-gp\/[^/]+$/,
];

export function InternalUrlPicker({
  value,
  onChange,
  options,
  placeholder,
  groupLabels,
  emptyLabel,
  openLabel,
  id,
  warnUnknown = false,
  unknownLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  options: InternalUrlOption[];
  placeholder: string;
  groupLabels: Record<InternalUrlOption["group"], string>;
  emptyLabel: string;
  /** Tooltip / aria-label of the "open link" button. */
  openLabel: string;
  id?: string;
  /** Show a warning badge when the value isn't a known page/route. */
  warnUnknown?: boolean;
  unknownLabel?: string;
}) {
  // Grouped item list for the Root — item values are the raw URL strings, so
  // the input shows the URL and custom typed values round-trip unchanged.
  const groupedItems = useMemo(
    () =>
      GROUP_ORDER.map((group) => ({
        label: group,
        items: options
          .filter((option) => option.group === group)
          .map((option) => option.value),
      })).filter((group) => group.items.length > 0),
    [options],
  );

  const optionByValue = useMemo(
    () => new Map(options.map((option) => [option.value, option])),
    [options],
  );

  const trimmed = value.trim();
  const unknown =
    warnUnknown &&
    trimmed !== "" &&
    !optionByValue.has(trimmed) &&
    !KNOWN_DYNAMIC_PATTERNS.some((pattern) => pattern.test(trimmed));

  function openLink() {
    if (!trimmed) return;
    const url = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : trimmed.startsWith("/")
        ? trimmed
        : `/${trimmed}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">
        <Combobox
          items={groupedItems}
          value={value || null}
          onValueChange={(next) => onChange(next ?? "")}
          filter={(item, query) => {
            const needle = query.trim().toLowerCase();
            if (needle === "") return true;
            const option = optionByValue.get(item as string);
            const label = option?.label ?? (item as string);
            return (
              label.toLowerCase().includes(needle) ||
              (item as string).toLowerCase().includes(needle)
            );
          }}
          autoHighlight
        >
          <ComboboxInput
            id={id}
            className="w-full"
            showTrigger
            showClear
            placeholder={placeholder}
            onKeyDown={(event) => {
              // Commit a free-typed URL on Enter even when the list has no
              // matching item (Base UI leaves the value uncommitted then).
              if (event.key === "Enter") {
                const typed = event.currentTarget.value.trim();
                if (typed && typed !== value) onChange(typed);
              }
            }}
            onBlur={(event) => {
              // Commit the typed text when focus leaves the field (covers
              // clicking elsewhere without pressing Enter).
              const typed = event.currentTarget.value.trim();
              if (typed && typed !== value) onChange(typed);
            }}
          />
          <ComboboxContent align="start">
            <ComboboxEmpty>{emptyLabel}</ComboboxEmpty>
            <ComboboxList>
              {(group) => {
                const key = group.label;
                return (
                  <ComboboxGroup key={key} items={group.items}>
                    <ComboboxLabel>
                      {groupLabels[key as InternalUrlOption["group"]] ?? key}
                    </ComboboxLabel>
                    <ComboboxCollection>
                      {(item) => {
                        const option = optionByValue.get(item as string);
                        if (!option) return null;
                        return (
                          <ComboboxItem key={option.value} value={option.value}>
                            <span className="min-w-0 flex-1 truncate">
                              {option.label}
                            </span>
                            <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                              {option.value}
                            </span>
                          </ComboboxItem>
                        );
                      }}
                    </ComboboxCollection>
                  </ComboboxGroup>
                );
              }}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>

        {unknown && (
          <p
            role="status"
            className="mt-1.5 flex items-start gap-1.5 text-xs text-amber-600 dark:text-amber-400"
          >
            <TriangleAlert
              className="mt-px size-3.5 shrink-0"
              aria-hidden
            />
            <span>{unknownLabel}</span>
          </p>
        )}
      </div>

      <Button
        type="button"
        variant="outline"
        size="icon"
        className="mt-px shrink-0"
        disabled={!trimmed}
        onClick={openLink}
        title={openLabel}
        aria-label={openLabel}
      >
        <ExternalLink aria-hidden />
      </Button>
    </div>
  );
}
