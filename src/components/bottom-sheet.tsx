"use client";

import { useEffect, useRef, useState } from "react";
import { tapFeedback } from "@/lib/haptics";

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export default function BottomSheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const panel = useRef<HTMLDivElement | null>(null);
  const restoreTo = useRef<HTMLElement | null>(null);
  const [dragY, setDragY] = useState(0);
  const dragStart = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;

    restoreTo.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panel.current) return;

      // Keep Tab inside the sheet; a dialog you can tab out of is not modal.
      const targets = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (targets.length === 0) return;
      const first = targets[0];
      const last = targets[targets.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      restoreTo.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  // The component stays mounted while closed, so the drag offset has to be
  // cleared on the way out or the next open starts half-dismissed.
  function close() {
    setDragY(0);
    onClose();
  }

  function onTouchStart(e: React.TouchEvent) {
    dragStart.current = e.touches[0].clientY;
  }

  function onTouchMove(e: React.TouchEvent) {
    if (dragStart.current === null) return;
    const delta = e.touches[0].clientY - dragStart.current;
    // Downward only; dragging up should not detach the sheet from the edge.
    if (delta > 0) setDragY(delta);
  }

  function onTouchEnd() {
    if (dragY > 110) {
      tapFeedback();
      close();
    } else {
      setDragY(0);
    }
    dragStart.current = null;
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center sm:justify-center">
      <button
        type="button"
        aria-label="Tutup"
        onClick={close}
        className="absolute inset-0 bg-black/45 cursor-default"
      />

      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        style={{ transform: dragY ? `translateY(${dragY}px)` : undefined }}
        className={`relative w-full sm:max-w-md bg-surface rounded-t-sheet sm:rounded-sheet
          max-h-[88vh] overflow-y-auto pb-safe shadow-lift outline-none
          ${dragY ? "" : "animate-sheet-in"}`}
      >
        {/* The grabber is the affordance for the drag; it is also the drag surface. */}
        <div
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          className="sm:hidden pt-3 pb-1 flex justify-center touch-none"
        >
          <span aria-hidden="true" className="block w-10 h-1 rounded-full bg-border" />
        </div>

        <div className="flex items-center justify-between gap-4 px-5 pt-3 sm:pt-5 pb-2">
          <h2 className="font-heading text-lg font-semibold text-text-primary">{title}</h2>
          <button
            type="button"
            onClick={close}
            aria-label="Tutup"
            className="pressable w-11 h-11 -mr-2 inline-flex items-center justify-center rounded-btn text-text-secondary"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="px-5 pb-5">{children}</div>
      </div>
    </div>
  );
}
