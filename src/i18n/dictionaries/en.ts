/**
 * English dictionary barrel — imports all domain slices and merges them.
 * The runtime cost is a one-time deep merge at server start.
 */

import type { DictionaryBase } from "./index"
import core from "./en-core.json"
import homepage from "./en-homepage.json"
import legal from "./en-legal.json"
import admin from "./en-admin.json"
import ita from "./en-ita.json"
import news from "./en-news.json"
import content from "./en-content.json"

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

const enDict = [core, homepage, legal, admin, ita, news, content].reduce(
  (acc, slice) => deepMerge(acc, slice as Record<string, unknown>),
  {} as Record<string, unknown>,
) as unknown as DictionaryBase

export default enDict
