import "server-only";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "./config";

const dictionaries = {
  th: () => import("./dictionaries/th.json").then((m) => m.default),
  en: () => import("./dictionaries/en.json").then((m) => m.default),
} as const;

export async function getDictionary() {
  const currentLocale = await lang();
  if (!isLocale(currentLocale)) notFound();
  return dictionaries[currentLocale]();
}

export type { Dictionary } from "./dictionaries";

export async function getLocale(): Promise<Locale> {
  const currentLocale = await lang();
  if (!isLocale(currentLocale)) notFound();
  return currentLocale;
}
// force cache invalidation
