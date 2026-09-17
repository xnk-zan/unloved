// Run: node scripts/check-search-escaping.mts
// Guards the two-stage escaping in catalog-query.ts. A regression here does not
// throw — it silently truncates the filter or turns a character the buyer typed
// into a wildcard, so the failure mode is wrong results, not an error.
import assert from "node:assert/strict";
import { ilikeOrValue, itemSearchFilter, shopSearchFilter } from "../src/lib/catalog-query.ts";

// Plain text is wrapped and quoted, nothing else.
assert.equal(ilikeOrValue("jaket"), '"%jaket%"');

// A comma must stay inside the quoted value, or PostgREST reads it as the end
// of this filter and the start of another.
assert.equal(ilikeOrValue("jaket, celana"), '"%jaket, celana%"');

// A LIKE wildcard the buyer typed is escaped for LIKE, then that escape's
// backslash is itself escaped for the quoted value: two backslashes reach the
// wire, one reaches LIKE.
assert.equal(ilikeOrValue("diskon 50%"), '"%diskon 50\\\\%%"');
assert.equal(ilikeOrValue("kaos_polos"), '"%kaos\\\\_polos%"');

// A typed backslash goes through both stages too, so it quadruples.
assert.equal(ilikeOrValue("a\\b"), '"%a\\\\\\\\b%"');

// A double quote must not close the quoted value early.
assert.equal(ilikeOrValue('say "hi"'), '"%say \\"hi\\"%"');

// Parentheses are reserved in the or() grammar and must survive quoting.
assert.equal(ilikeOrValue("kaos (baru)"), '"%kaos (baru)%"');

// Both helpers put the same escaped value on every column they search.
assert.equal(
  itemSearchFilter("buku, diktat"),
  'nama_barang.ilike."%buku, diktat%",deskripsi.ilike."%buku, diktat%"'
);
assert.equal(shopSearchFilter("XNK"), 'nama.ilike."%XNK%",shop_name.ilike."%XNK%"');

/** Walks the string the way PostgREST does: a backslash escapes the next char. */
function unescapedQuoteCount(s: string) {
  let count = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "\\") {
      i++;
      continue;
    }
    if (s[i] === '"') count++;
  }
  return count;
}

// Exactly two unescaped quotes means the value opens and closes once and
// nothing inside it broke out of the quoting. This is the property that stops a
// search term from becoming extra filter syntax.
for (const term of ['a"b', "a\\b", "50%", "x_y", "a,b", "(c)", 'mix"\\%_,()', '"; drop']) {
  const out = ilikeOrValue(term);
  assert.equal(
    unescapedQuoteCount(out),
    2,
    `unbalanced quotes for ${JSON.stringify(term)}: ${out}`
  );
}

console.log("search escaping: all checks passed");
