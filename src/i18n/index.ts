import { en } from "./dictionaries/en";
import { zh, type Dictionary } from "./dictionaries/zh";
import type { Locale } from "./config";

export type { Dictionary };
export * from "./config";

const dictionaries: Record<Locale, Dictionary> = { zh, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/**
 * Look up a label in an option map (e.g. `t.options.allergens`), falling back to
 * the raw value — user-entered custom values have no translation.
 */
export function optionLabel(map: Record<string, string>, value: string | null | undefined): string {
  if (value == null) return "";
  return map[value] ?? value;
}

/** Join list items with the locale's separator ("、" vs ", "). */
export function joinList(t: Dictionary, items: string[]): string {
  return items.join(t.common.listSeparator);
}
