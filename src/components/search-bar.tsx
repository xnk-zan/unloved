"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}

export default function SearchBar({
  target = "/",
  autoFocus = false,
  shortcut = false,
}: {
  target?: string;
  autoFocus?: boolean;
  /** Bind "/" to focus this field. Only one search bar on a page should own it. */
  shortcut?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const inputRef = useRef<HTMLInputElement>(null);
  // The header and /cari both render a search bar, so a fixed id would collide.
  const inputId = useId();

  useEffect(() => {
    if (!shortcut) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      // Hidden below md; focusing an invisible field would trap the keystroke.
      if (!inputRef.current?.offsetParent) return;
      e.preventDefault();
      inputRef.current.focus();
      inputRef.current.select();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [shortcut]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (q.trim()) params.set("q", q.trim());
    else params.delete("q");
    router.push(`${target}?${params.toString()}`);
  }

  return (
    <form onSubmit={handleSubmit} role="search" className="relative w-full">
      <label htmlFor={inputId} className="sr-only">
        Cari barang
      </label>
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
      >
        <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
        <path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <input
        ref={inputRef}
        id={inputId}
        type="search"
        autoFocus={autoFocus}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") e.currentTarget.blur();
        }}
        placeholder="Cari jaket, buku kuliah, kalkulator..."
        aria-keyshortcuts={shortcut ? "/" : undefined}
        className="peer w-full h-11 pl-10 pr-4 bg-surface border border-border rounded-btn text-sm text-text-primary placeholder:text-text-secondary/70 hover:border-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
      />
      {shortcut && !q && (
        <kbd
          aria-hidden="true"
          className="hidden lg:inline-flex absolute right-3 top-1/2 -translate-y-1/2 items-center justify-center w-6 h-6 rounded-md border border-border bg-background text-xs font-body text-text-secondary pointer-events-none peer-focus:opacity-0 transition-opacity"
        >
          /
        </kbd>
      )}
    </form>
  );
}
