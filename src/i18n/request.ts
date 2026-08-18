import "server-only";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "./config";
import { eservicesEn, eservicesTh, type EServicesDictionary } from "./dictionaries/eservices";

const baseDictionaries = {
  th: () => import("./dictionaries/th.json").then((m) => m.default),
  en: () => import("./dictionaries/en.json").then((m) => m.default),
} as const;

const eservicesSlices = {
  th: eservicesTh,
  en: eservicesEn,
} as const satisfies Record<Locale, EServicesDictionary>;

function deepMerge<T>(base: T, extra: EServicesDictionary): T & EServicesDictionary {
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(extra)) {
    const existing = out[key];
    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      existing &&
      typeof existing === "object" &&
      !Array.isArray(existing)
    ) {
      out[key] = deepMerge(existing, value as EServicesDictionary);
    } else {
      out[key] = value;
    }
  }
  return out as T & EServicesDictionary;
}

export async function getDictionary() {
  const currentLocale = await lang();
  if (!isLocale(currentLocale)) notFound();
  const base = await baseDictionaries[currentLocale]();
  return deepMerge(base, eservicesSlices[currentLocale]);
}

export type { Dictionary, DictionaryBase } from "./dictionaries";

export async function getLocale(): Promise<Locale> {
  const currentLocale = await lang();
  if (!isLocale(currentLocale)) notFound();
  return currentLocale;
}
// force cache invalidation
