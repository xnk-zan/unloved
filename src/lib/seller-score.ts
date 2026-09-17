/**
 * A score needs enough ratings to mean anything. One buyer who was happy with a
 * charger should not make a seller look like the best on campus, and one bad
 * day should not sink someone who has done nothing else wrong — with n=1 the
 * average IS that single opinion, presented as if it were a reputation.
 *
 * Three is not a statistically interesting number; it is the smallest one where
 * a single rating cannot be the whole story.
 */
export const MIN_REVIEWS_FOR_SCORE = 3;

export type SellerScore =
  | { ready: true; average: number; count: number }
  | { ready: false; count: number; needed: number };

export function sellerScore(ratings: readonly number[]): SellerScore {
  const count = ratings.length;

  if (count < MIN_REVIEWS_FOR_SCORE) {
    return { ready: false, count, needed: MIN_REVIEWS_FOR_SCORE - count };
  }

  const total = ratings.reduce((sum, rating) => sum + rating, 0);
  // One decimal place: the extra digits would imply a precision that a dozen
  // ratings do not have.
  return { ready: true, average: Math.round((total / count) * 10) / 10, count };
}
