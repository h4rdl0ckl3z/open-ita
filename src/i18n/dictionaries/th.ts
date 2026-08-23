/**
 * Thai dictionary barrel — imports all domain slices and merges them.
 * The runtime cost is a one-time deep merge at server start.
 */

import type { DictionaryBase } from "./index"
import core from "./th-core.json"
import homepage from "./th-homepage.json"
import legal from "./th-legal.json"
import admin from "./th-admin.json"
import ita from "./th-ita.json"
import news from "./th-news.json"
import content from "./th-content.json"

function deepMerge<T extends Record<string, unknown>>(target: T, source: Record<string, unknown>): T {
  const out = { ...target }
  for (const [key, value] of Object.entries(source)) {
    const existing = out[key as keyof T]
    if (
      value && typeof value === "object" && !Array.isArray(value) &&
      existing && typeof existing === "object" && !Array.isArray(existing)
    ) {
      out[key as keyof T] = deepMerge(
        existing as Record<string, unknown>,
        value as Record<string, unknown>,
      ) as T[keyof T]
    } else {
      ;(out as Record<string, unknown>)[key] = value
    }
  }
  return out
}

const thDict = [core, homepage, legal, admin, ita, news, content].reduce(
  (acc, slice) => deepMerge(acc, slice as Record<string, unknown>),
  {} as Record<string, unknown>,
) as unknown as DictionaryBase

export default thDict
