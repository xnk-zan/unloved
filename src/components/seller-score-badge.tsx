import Stars from "@/components/stars";
import type { SellerScore } from "@/lib/seller-score";

/**
 * Shows a score only once it means something — below the threshold it says how
 * many ratings are still missing instead, which is honest and also nudges the
 * next buyer to leave one. See sellerScore().
 *
 * `quiet` renders nothing when there is no score yet, for places where an
 * explanation would be noise rather than context.
 */
export default function SellerScoreBadge({
  score,
  quiet,
}: {
  score: SellerScore;
  quiet?: boolean;
}) {
  if (!score.ready) {
    if (quiet) return null;
    return (
      <span className="text-sm text-text-secondary">
        {score.count === 0
          ? "Belum ada ulasan"
          : `${score.count} ulasan — skor muncul setelah ${score.needed} ulasan lagi`}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-text-secondary">
      <Stars rating={score.average} />
      <span className="font-semibold text-text-primary">{score.average.toFixed(1)}</span>
      <span>dari {score.count} ulasan</span>
    </span>
  );
}
