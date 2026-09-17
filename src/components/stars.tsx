/**
 * Filled stars use primary-dark, the palette's accent *text* colour — the amber
 * a star wants is a background tint here, and DESIGN.md does not allow pastels
 * as ink. The label carries the rating, so the shapes stay decorative.
 */
export default function Stars({ rating }: { rating: number }) {
  const filled = Math.round(rating);

  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} dari 5 bintang`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill={n <= filled ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.6"
          className={n <= filled ? "text-primary-dark" : "text-text-secondary"}
        >
          <path
            d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.7l5.9-.9L12 3.5z"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  );
}
