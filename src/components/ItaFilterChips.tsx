import { CATEGORY_ORDER } from "@/lib/categories";
import { FilterChips } from "./FilterChips";
import type { ItaCategory } from "@/types/open-ita";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

export type ItaFilter = ItaCategory | "all";

export function ItaFilterChips({
  dict,
  lang,
  active,
  counts,
}: {
  dict: Dictionary;
  lang: Locale;
  active: ItaFilter;
  counts: Record<ItaCategory, number>;
}) {
  const total = CATEGORY_ORDER.reduce((sum, category) => sum + counts[category], 0);

  const items = [
    {
      label: dict.itaPage.all,
      href: `/${lang}/ita`,
      count: total,
      active: active === "all",
    },
    ...CATEGORY_ORDER.map((category) => ({
      label: dict.quick[category].title,
      href: `/${lang}/ita?category=${category}`,
      count: counts[category],
      active: active === category,
    })),
  ];

  return <FilterChips items={items} ariaLabel={dict.itaPage.filterLabel} />;
}
