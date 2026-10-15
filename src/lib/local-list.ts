/**
 * Small string lists kept in localStorage: recent searches, recently viewed
 * items, a guest's saved items. Storage can be missing or throw (private
 * windows, blocked site data), so every access degrades to an empty list and
 * nothing here is ever the only copy of anything that matters.
 */

export function readList(key: string): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export function writeList(key: string, values: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(values));
  } catch {
    // Storage full or blocked: the list is a convenience, so losing it is fine.
  }
}

/** Moves `value` to the front, dropping duplicates and anything past `max`. */
export function pushFront(key: string, value: string, max: number) {
  const next = [value, ...readList(key).filter((v) => v !== value)].slice(0, max);
  writeList(key, next);
  return next;
}

export const RECENT_SEARCHES_KEY = "ul_searches";
export const RECENTLY_VIEWED_KEY = "ul_recent";
export const GUEST_FAVORITES_KEY = "ul_favs";
