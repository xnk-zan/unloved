"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { tapFeedback } from "@/lib/haptics";

const TRIGGER = 64;
const MAX_PULL = 96;

export default function PullToRefresh() {
  const router = useRouter();
  const [pull, setPull] = useState(0);
  const [busy, setBusy] = useState(false);
  const startY = useRef<number | null>(null);
  const fired = useRef(false);

  function refresh() {
    setBusy(true);
    tapFeedback();
    router.refresh();
    // router.refresh() resolves nothing observable, so the indicator is timed.
    setTimeout(() => {
      setBusy(false);
      setPull(0);
    }, 900);
  }

  useEffect(() => {
    function onStart(e: TouchEvent) {
      // Only from a resting top; otherwise this fights normal scrolling.
      startY.current = window.scrollY === 0 ? e.touches[0].clientY : null;
      fired.current = false;
    }

    function onMove(e: TouchEvent) {
      if (startY.current === null || busy) return;
      const delta = e.touches[0].clientY - startY.current;
      if (delta <= 0) return;
      // Resistance, so the sheet of content feels attached rather than loose.
      setPull(Math.min(delta * 0.45, MAX_PULL));
      if (delta > 8) e.preventDefault();
    }

    function onEnd() {
      if (startY.current === null) return;
      startY.current = null;
      if (pull >= TRIGGER && !fired.current) {
        fired.current = true;
        refresh();
      } else if (!busy) {
        setPull(0);
      }
    }

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
    };
  });

  const ready = pull >= TRIGGER;

  return (
    <>
      {/* Floating so the control below can live inline without the two needing
          to share state across the tree. */}
      <div
        aria-hidden="true"
        style={{
          transform: `translateY(${busy ? 12 : Math.max(pull - 24, -40)}px)`,
          opacity: busy || pull > 8 ? 1 : 0,
        }}
        className="sm:hidden fixed left-0 right-0 top-16 z-30 flex justify-center pointer-events-none transition-opacity duration-150"
      >
        <span
          className={`inline-flex items-center gap-2 rounded-full bg-surface-raised border border-border px-3 py-1.5 shadow-soft text-xs font-medium ${
            ready || busy ? "text-primary-dark" : "text-text-secondary"
          }`}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            className={busy ? "animate-spin" : ""}
            style={{ transform: busy ? undefined : `rotate(${pull * 3}deg)` }}
          >
            <path
              d="M20 12a8 8 0 10-2.3 5.7M20 12V6m0 6h-6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {busy ? "Memuat ulang..." : ready ? "Lepas untuk muat ulang" : "Tarik untuk muat ulang"}
        </span>
      </div>

      {/* The gesture is unreachable by keyboard and screen reader, so the same
          action needs a real control. */}
      <button
        type="button"
        onClick={refresh}
        disabled={busy}
        aria-label="Muat ulang katalog"
        className="pressable sm:hidden inline-flex items-center justify-center w-11 h-11 rounded-btn border border-border bg-surface text-text-secondary disabled:opacity-60"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M20 12a8 8 0 10-2.3 5.7M20 12V6m0 6h-6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </>
  );
}
