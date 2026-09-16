"use client";

import { useRef, useState } from "react";
import { tapFeedback } from "@/lib/haptics";

export type SwipeAction = {
  label: string;
  onAction: () => void;
  tone?: "default" | "danger";
};

const OPEN_AT = 56;

/**
 * Reveals actions on a left swipe. Purely additive: every action here also has
 * an ordinary button inside the row, because a swipe cannot be performed with a
 * keyboard or announced by a screen reader.
 */
export default function SwipeRow({
  actions,
  children,
}: {
  actions: SwipeAction[];
  children: React.ReactNode;
}) {
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startX = useRef<number | null>(null);
  const startOffset = useRef(0);
  const maxOffset = actions.length * 88;

  function onTouchStart(e: React.TouchEvent) {
    startX.current = e.touches[0].clientX;
    startOffset.current = offset;
    setDragging(true);
  }

  function onTouchMove(e: React.TouchEvent) {
    if (startX.current === null) return;
    const delta = e.touches[0].clientX - startX.current;
    setOffset(Math.max(-maxOffset, Math.min(0, startOffset.current + delta)));
  }

  function onTouchEnd() {
    if (startX.current === null) return;
    startX.current = null;
    setDragging(false);

    const shouldOpen = offset < -OPEN_AT;
    // Only buzz on the transition into the open state, not on every release.
    if (shouldOpen && offset > -maxOffset) tapFeedback();
    setOffset(shouldOpen ? -maxOffset : 0);
  }

  return (
    <div className="relative overflow-hidden rounded-card">
      <div className="absolute inset-y-0 right-0 flex" aria-hidden="true">
        {actions.map((a) => (
          <button
            key={a.label}
            type="button"
            tabIndex={-1}
            onClick={() => {
              tapFeedback();
              setOffset(0);
              a.onAction();
            }}
            className={`w-22 px-4 text-sm font-semibold ${
              a.tone === "danger" ? "bg-warning text-white" : "bg-secondary text-text-primary"
            }`}
            style={{ width: 88 }}
          >
            {a.label}
          </button>
        ))}
      </div>

      <div
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        style={{
          transform: `translateX(${offset}px)`,
          transition: dragging ? "none" : "transform var(--dur-base) var(--ease-standard)",
        }}
        className="relative bg-surface"
      >
        {children}
      </div>
    </div>
  );
}
