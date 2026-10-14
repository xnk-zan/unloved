"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

export type MenuEntry = {
  label: string;
  href?: string;
  external?: boolean;
  onSelect?: () => void;
  tone?: "danger";
};

/**
 * The desktop counterpart of BottomSheet for short action lists: a popover
 * anchored to its trigger, following the WAI-ARIA menu-button pattern so it
 * works by keyboard (arrows, Home/End, Esc) as well as by pointer.
 */
export default function DropdownMenu({
  label,
  trigger,
  triggerClassName,
  items,
  heading,
  align = "end",
  className = "",
}: {
  label: string;
  trigger: React.ReactNode;
  triggerClassName: string;
  items: MenuEntry[];
  heading?: React.ReactNode;
  align?: "start" | "end";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    rootRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();

    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function onMenuKeyDown(e: React.KeyboardEvent) {
    const entries = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
    );
    const index = entries.indexOf(document.activeElement as HTMLElement);
    const focusAt = (i: number) => entries[(i + entries.length) % entries.length]?.focus();

    if (e.key === "Escape") {
      e.preventDefault();
      // The menu may live inside a sheet or dialog that also closes on Esc.
      e.stopPropagation();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      focusAt(index + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusAt(index - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusAt(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusAt(entries.length - 1);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  }

  const itemClass = (tone?: "danger") =>
    `flex w-full items-center min-h-[40px] px-3 rounded-[8px] text-sm text-left transition-colors focus-visible:outline-offset-0 ${
      tone === "danger"
        ? "text-warning hover:bg-warning/10 focus:bg-warning/10"
        : "text-text-primary hover:bg-border/40 focus:bg-border/40"
    }`;

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={triggerClassName}
      >
        {trigger}
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={label}
          onKeyDown={onMenuKeyDown}
          className={`animate-menu-in absolute top-full mt-2 z-[60] min-w-56 p-1.5 rounded-btn border border-border bg-surface-raised shadow-lift ${
            align === "end" ? "right-0" : "left-0 origin-top-left"
          }`}
        >
          {heading && (
            <div className="px-3 pt-2 pb-2.5 mb-1 border-b border-border" role="presentation">
              {heading}
            </div>
          )}
          {items.map((entry) =>
            entry.href ? (
              entry.external ? (
                <a
                  key={entry.label}
                  role="menuitem"
                  href={entry.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className={itemClass(entry.tone)}
                >
                  {entry.label}
                </a>
              ) : (
                <Link
                  key={entry.label}
                  role="menuitem"
                  href={entry.href}
                  onClick={() => setOpen(false)}
                  className={itemClass(entry.tone)}
                >
                  {entry.label}
                </Link>
              )
            ) : (
              <button
                key={entry.label}
                role="menuitem"
                type="button"
                onClick={() => {
                  setOpen(false);
                  entry.onSelect?.();
                }}
                className={itemClass(entry.tone)}
              >
                {entry.label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
