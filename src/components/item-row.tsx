"use client";

import { Children, useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";

/**
 * One titled, horizontally scrolling shelf on the catalogue home. Native
 * overflow scrolling does the work (trackpads, shift+wheel, touch); the arrow
 * buttons are for mice and keyboards, and disable themselves at each end.
 */
export default function ItemRow({
  title,
  icon,
  href,
  hrefLabel = "Lihat semua",
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  href?: string;
  hrefLabel?: string;
  children: React.ReactNode;
}) {
  const track = useRef<HTMLDivElement | null>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const measure = useCallback(() => {
    const node = track.current;
    if (!node) return;
    // A pixel of slack: fractional widths leave scrollLeft just shy of the end.
    setEdges({
      start: node.scrollLeft <= 1,
      end: node.scrollLeft + node.clientWidth >= node.scrollWidth - 1,
    });
  }, []);

  useEffect(() => {
    const node = track.current;
    if (!node) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [measure]);

  function page(direction: 1 | -1) {
    const node = track.current;
    if (!node) return;
    node.scrollBy({ left: direction * node.clientWidth * 0.9, behavior: "smooth" });
  }

  const headingId = useId();
  const scrollable = !(edges.start && edges.end);

  return (
    <section aria-labelledby={headingId}>
      <div className="flex items-center gap-3 mb-4">
        {icon}
        <h2 id={headingId} className="text-xl font-semibold text-text-primary">
          {title}
        </h2>
        {href && (
          <Link
            href={href}
            className="ml-2 text-sm font-medium text-primary-dark hover:underline underline-offset-4"
          >
            {hrefLabel}
          </Link>
        )}
        {scrollable && (
          <div className="ml-auto flex items-center gap-2">
            <ArrowButton label={`Geser ${title} ke kiri`} disabled={edges.start} onClick={() => page(-1)} flip />
            <ArrowButton label={`Geser ${title} ke kanan`} disabled={edges.end} onClick={() => page(1)} />
          </div>
        )}
      </div>

      <div
        ref={track}
        onScroll={measure}
        className="flex gap-4 lg:gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-1 px-1 pb-2"
      >
        {Children.map(children, (child) => (
          <div className="shrink-0 snap-start w-[calc((100%-2*1.25rem)/3)] xl:w-[calc((100%-3*1.25rem)/4)] 2xl:w-[calc((100%-4*1.25rem)/5)]">
            {child}
          </div>
        ))}
      </div>
    </section>
  );
}

function ArrowButton({
  label,
  disabled,
  onClick,
  flip = false,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  flip?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-border bg-surface text-text-primary hover:bg-secondary transition-colors disabled:opacity-40 disabled:cursor-default disabled:hover:bg-surface"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
        className={flip ? "rotate-180" : ""}
      >
        <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
