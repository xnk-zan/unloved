// Run: node scripts/check-shop-layout.mjs
// Mirrors src/lib/shop-layout.ts. Every item must land in exactly one block —
// a seller whose item silently disappears from their own shop has no way to
// diagnose it, so this is checked rather than assumed.
import assert from "node:assert/strict";

function partitionShopItems(items, sections) {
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

const item = (id, extra = {}) => ({ id, featured_rank: null, section_id: null, ...extra });
const all = (r) => [...r.featured, ...r.grouped.flatMap((g) => g.items), ...r.ungrouped];

function coversExactlyOnce(items, sections) {
  const seen = all(partitionShopItems(items, sections)).map((i) => i.id);
  assert.equal(seen.length, items.length, "item count changed");
  assert.equal(new Set(seen).size, items.length, "an item was duplicated across blocks");
}

const sections = [
  { id: "s1", nama: "Baju", position: 0 },
  { id: "s2", nama: "Buku", position: 1 },
];

// nothing configured: every item falls through to ungrouped
{
  const items = [item("a"), item("b")];
  const r = partitionShopItems(items, []);
  assert.deepEqual(r.ungrouped.map((i) => i.id), ["a", "b"]);
  assert.equal(r.featured.length, 0);
  assert.equal(r.grouped.length, 0);
  coversExactlyOnce(items, []);
}

// pinned items are ordered by rank and leave the shelves
{
  const items = [
    item("a", { featured_rank: 3 }),
    item("b", { featured_rank: 1 }),
    item("c", { section_id: "s1" }),
  ];
  const r = partitionShopItems(items, sections);
  assert.deepEqual(r.featured.map((i) => i.id), ["b", "a"], "featured not sorted by rank");
  assert.deepEqual(r.grouped.map((g) => g.section.id), ["s1"]);
  assert.equal(r.ungrouped.length, 0);
  coversExactlyOnce(items, sections);
}

// a pinned item that also has a section appears only once, under featured
{
  const items = [item("a", { featured_rank: 1, section_id: "s1" })];
  const r = partitionShopItems(items, sections);
  assert.equal(r.featured.length, 1);
  assert.equal(r.grouped.length, 0, "pinned item leaked into its section too");
  coversExactlyOnce(items, sections);
}

// section deleted after the item was assigned: item must survive, not vanish
{
  const items = [item("a", { section_id: "gone" })];
  const r = partitionShopItems(items, sections);
  assert.deepEqual(r.ungrouped.map((i) => i.id), ["a"], "orphaned item disappeared");
  coversExactlyOnce(items, sections);
}

// empty sections are dropped so the page renders no bare headings
{
  const r = partitionShopItems([item("a")], sections);
  assert.equal(r.grouped.length, 0, "empty section produced a heading");
}

console.log("shop-layout: all checks passed");
