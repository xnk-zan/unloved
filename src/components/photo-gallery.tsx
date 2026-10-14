"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { tapFeedback } from "@/lib/haptics";

const SWIPE_THRESHOLD = 50;

export default function PhotoGallery({ photos, alt }: { photos: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const [drag, setDrag] = useState(0);
  const startX = useRef<number | null>(null);
  const lightbox = useRef<HTMLDialogElement>(null);
  const [zoomed, setZoomed] = useState(false);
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

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(active + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(active - 1);
    }
  }

  function openLightbox() {
    setZoomed(true);
    lightbox.current?.showModal();
  }

  // Arrow keys inside the lightbox: the dialog traps focus, so the gallery's
  // own handler never sees them.
  useEffect(() => {
    if (!zoomed) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") setActive((a) => Math.min(photos.length - 1, a + 1));
      else if (e.key === "ArrowLeft") setActive((a) => Math.max(0, a - 1));
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [zoomed, photos.length]);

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
        role="group"
        aria-roledescription="carousel"
        aria-label={`Foto ${alt}`}
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="group/gallery relative w-full aspect-square bg-border/20 rounded-card overflow-hidden touch-pan-y focus-visible:outline-offset-4"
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
                sizes="(max-width: 1024px) 100vw, 720px"
                priority={i === 0}
                className="object-cover"
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={openLightbox}
          aria-label="Perbesar foto"
          className="hidden lg:flex absolute inset-0 cursor-zoom-in"
        />

        {photos.length > 1 && (
          <>
            <NavArrow dir="prev" disabled={active === 0} onClick={() => go(active - 1)} />
            <NavArrow
              dir="next"
              disabled={active === photos.length - 1}
              onClick={() => go(active + 1)}
            />
          </>
        )}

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

      <dialog
        ref={lightbox}
        onClose={() => setZoomed(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) lightbox.current?.close();
        }}
        aria-label={`Foto ${alt}, ${active + 1} dari ${photos.length}`}
        className="m-auto w-[min(92vw,1100px)] h-[min(88vh,1100px)] bg-transparent p-0 backdrop:bg-black/80 overflow-visible"
      >
        {zoomed && (
          <div className="relative w-full h-full">
            <Image
              src={photos[active]}
              alt={alt}
              fill
              sizes="92vw"
              className="object-contain"
            />
            <button
              type="button"
              onClick={() => lightbox.current?.close()}
              aria-label="Tutup"
              className="absolute -top-2 -right-2 lg:-right-12 w-11 h-11 rounded-full bg-surface text-text-primary shadow-lift inline-flex items-center justify-center"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M7 7l10 10M17 7L7 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
            {photos.length > 1 && (
              <>
                <NavArrow dir="prev" disabled={active === 0} onClick={() => go(active - 1)} always />
                <NavArrow
                  dir="next"
                  disabled={active === photos.length - 1}
                  onClick={() => go(active + 1)}
                  always
                />
              </>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}

function NavArrow({
  dir,
  disabled,
  onClick,
  always = false,
}: {
  dir: "prev" | "next";
  disabled: boolean;
  onClick: () => void;
  /** Lightbox arrows stay visible; the inline ones appear on hover or focus. */
  always?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === "prev" ? "Foto sebelumnya" : "Foto berikutnya"}
      className={`absolute top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-surface/90 text-text-primary shadow-soft items-center justify-center transition-opacity disabled:opacity-0 disabled:pointer-events-none ${
        dir === "prev" ? "left-3" : "right-3"
      } ${
        always
          ? "inline-flex"
          : "hidden lg:inline-flex opacity-0 group-hover/gallery:opacity-100 focus-visible:opacity-100"
      }`}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d={dir === "prev" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
