// Run: node scripts/check-seller-score.mts
// The threshold is the whole point of this helper: without it a single happy
// buyer reads as a five-star reputation. That is a silent failure — the page
// renders fine, it just lies — so it is pinned here.
import assert from "node:assert/strict";
import { MIN_REVIEWS_FOR_SCORE, sellerScore } from "../src/lib/seller-score.ts";

// Below the threshold there is no average at all, not even a hidden one.
for (let count = 0; count < MIN_REVIEWS_FOR_SCORE; count++) {
  const result = sellerScore(Array(count).fill(5));
  assert.equal(result.ready, false, `${count} ratings should not produce a score`);
  assert.equal(result.count, count);
  assert.equal(result.ready === false && result.needed, MIN_REVIEWS_FOR_SCORE - count);
}

// One five-star rating is the case the feedback warned about by name.
assert.deepEqual(sellerScore([5]), { ready: false, count: 1, needed: 2 });

// At the threshold the score appears.
assert.deepEqual(sellerScore([5, 5, 5]), { ready: true, average: 5, count: 3 });
assert.deepEqual(sellerScore([1, 1, 1]), { ready: true, average: 1, count: 3 });

// Rounded to one decimal: 4.666… must not render as 4.666666666666667.
assert.deepEqual(sellerScore([5, 5, 4]), { ready: true, average: 4.7, count: 3 });
assert.deepEqual(sellerScore([4, 4, 5]), { ready: true, average: 4.3, count: 3 });

// A mixed set averages, rather than taking the newest or the loudest.
assert.deepEqual(sellerScore([1, 5, 3, 5]), { ready: true, average: 3.5, count: 4 });

// The average never escapes the rating scale, whatever the mix.
const scale = [1, 2, 3, 4, 5];
for (let size = MIN_REVIEWS_FOR_SCORE; size < 40; size++) {
  const ratings = Array.from({ length: size }, (_, i) => scale[i % scale.length]);
  const result = sellerScore(ratings);
  assert.equal(result.ready, true);
  if (result.ready) {
    assert.ok(result.average >= 1 && result.average <= 5, `out of scale: ${result.average}`);
    assert.equal(result.count, size);
  }
}

console.log("seller score: all checks passed");
