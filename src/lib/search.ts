/**
 * OpenITA — Search helpers.
 * Shared, locale-aware matching used by the header search box and the
 * `/ita` and `/news` list pages (`?q=` searchParams).
 */

export function normalizeSearch(value: string): string {
  return value.trim().toLocaleLowerCase();
}

/**
 * Returns `true` when the (already trimmed) `query` is contained — case
 * insensitive — in any of the given searchable `fields`. An empty query
 * matches everything, so callers can pass it through unconditionally.
 */
export function matchesQuery(
  fields: (string | undefined | null)[],
  query: string,
): boolean {
  const q = normalizeSearch(query);
  if (!q) return true;
  return fields.some((field) => field != null && normalizeSearch(field).includes(q));
}
