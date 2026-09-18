"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { tapFeedback } from "@/lib/haptics";

const SWIPE_THRESHOLD = 50;

export default function PhotoGallery({ photos, alt }: { photos: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const [drag, setDrag] = useState(0);
  const startX = useRef<number | null>(null);
  // Lazy initializer, not an effect: avoids a render where the swipe already
  // animated once before the media query could be read.
  const [reducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  function go(next: number) {
    const clamped = Math.max(0, Math.min(photos.length - 1, next));
    if (clamped !== active) {
      tapFeedback(6);
      setActive(clamped);
    }
    setDrag(0);
  }

  function onTouchStart(e: React.TouchEvent) {
    if (photos.length < 2) return;
    startX.current = e.touches[0].clientX;
  }

  function onTouchMove(e: React.TouchEvent) {
    if (startX.current === null) return;
    const delta = e.touches[0].clientX - startX.current;
    // Resist at the ends so the edges feel like edges, not a broken swipe.
    const atEdge = (delta > 0 && active === 0) || (delta < 0 && active === photos.length - 1);
    setDrag(atEdge ? delta * 0.25 : delta);
  }

  function onTouchEnd() {
    if (startX.current === null) return;
    startX.current = null;
    if (drag <= -SWIPE_THRESHOLD) go(active + 1);
    else if (drag >= SWIPE_THRESHOLD) go(active - 1);
    else setDrag(0);
  }

  return (
    <div className="flex flex-col gap-2">
      <div
        className="relative w-full aspect-square bg-border/20 rounded-card overflow-hidden touch-pan-y"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="flex h-full w-full"
          style={{
            transform: `translateX(calc(${-active * 100}% + ${drag}px))`,
            transition:
              drag || reducedMotion ? "none" : "transform var(--dur-base) var(--ease-standard)",
          }}
        >
          {photos.map((photo, i) => (
            <div key={photo} className="relative h-full w-full shrink-0">
              <Image
                src={photo}
                alt={i === active ? alt : ""}
                fill
                sizes="500px"
                priority={i === 0}
                className="object-cover"
              />
            </div>
          ))}
        </div>

        {photos.length > 1 && (
          <div
            aria-hidden="true"
            className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5"
          >
            {photos.map((photo, i) => (
              <span
                key={photo}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  i === active ? "w-5 bg-surface" : "w-1.5 bg-surface/60"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Thumbnails stay: swiping is unreachable by keyboard and screen reader. */}
      {photos.length > 1 && (
        <div className="flex gap-2">
          {photos.map((photo, i) => (
            <button
              key={photo}
              type="button"
              onClick={() => go(i)}
              aria-label={`Lihat foto ${i + 1} dari ${photos.length}`}
              aria-current={i === active}
              className={`pressable relative w-16 h-16 rounded-btn overflow-hidden shrink-0 border-2 transition-colors ${
                i === active ? "border-primary-dark" : "border-transparent"
              }`}
            >
              <Image src={photo} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
