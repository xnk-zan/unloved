"use client";

import { useFavorites } from "@/components/favorites-provider";
import { tapFeedback } from "@/lib/haptics";

/** Heart toggle for one item. 44px target; the visible disc is smaller. */
export default function SaveButton({
  itemId,
  itemName,
  className = "",
}: {
  itemId: string;
  itemName: string;
  className?: string;
}) {
  const { ids, ready, toggle } = useFavorites();
  const saved = ids.has(itemId);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Hapus ${itemName} dari simpanan` : `Simpan ${itemName}`}
      disabled={!ready}
      onClick={() => {
        tapFeedback(8);
        toggle(itemId);
      }}
      className={`group/save inline-flex items-center justify-center w-11 h-11 ${className}`}
    >
      <span
        className={`inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface/90 backdrop-blur-sm shadow-soft transition-colors group-hover/save:bg-surface ${
          saved ? "text-primary-dark" : "text-text-primary"
        }`}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill={saved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
        </svg>
      </span>
    </button>
  );
}
