import type { Item, ShopSection } from "@/lib/types";

export type ShopLayout = {
  featured: Item[];
  grouped: { section: ShopSection; items: Item[] }[];
  ungrouped: Item[];
};

/**
 * Splits a shop's items into the blocks its page renders. Every item lands in
 * exactly one block: pinned items leave the shelves, and an item pointing at a
 * section that no longer exists falls back to ungrouped rather than vanishing.
 */
export function partitionShopItems(items: Item[], sections: ShopSection[]): ShopLayout {
  const featured = items
    .filter((i) => i.featured_rank !== null)
    .sort((a, b) => (a.featured_rank ?? 0) - (b.featured_rank ?? 0));

  const featuredIds = new Set(featured.map((i) => i.id));
  const rest = items.filter((i) => !featuredIds.has(i.id));

  const grouped = sections
    .map((section) => ({ section, items: rest.filter((i) => i.section_id === section.id) }))
    .filter((g) => g.items.length > 0);

  const groupedIds = new Set(grouped.flatMap((g) => g.items.map((i) => i.id)));
  const ungrouped = rest.filter((i) => !groupedIds.has(i.id));

  return { featured, grouped, ungrouped };
}
