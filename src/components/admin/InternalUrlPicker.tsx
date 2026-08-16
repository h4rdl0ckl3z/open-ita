"use client";

/**
 * Searchable internal-URL picker used by the admin editors (ITA year
 * disclosures, navigation manager). Offers the fixed site routes plus the
 * Tiptap / Craft.js page slugs grouped by source; the field stays a
 * free-form input, so typing a URL that matches nothing and pressing Enter
 * commits it as-is (internal links are not limited to known pages).
 *
 * Built on the Base UI Combobox's grouped-items API: the Root receives the
 * groups (`[{ label, items }]`) and `ComboboxList`'s function child receives
 * each *filtered* group, which is rendered with `ComboboxGroup` +
 * `ComboboxCollection` — so the framework drives filtering, keyboard
 * navigation, highlighting and the empty state. A custom `filter` makes
 * Thai labels searchable while the input itself displays the raw URL.
 */
import { useMemo } from "react";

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

export function InternalUrlPicker({
  value,
  onChange,
  options,
  placeholder,
  groupLabels,
  emptyLabel,
  id,
}: {
  value: string;
  onChange: (value: string) => void;
  options: InternalUrlOption[];
  placeholder: string;
  groupLabels: Record<InternalUrlOption["group"], string>;
  emptyLabel: string;
  id?: string;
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

  return (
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
  );
}
