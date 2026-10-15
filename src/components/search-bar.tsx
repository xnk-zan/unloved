"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { shopHitsQuery } from "@/lib/catalog-query";
import { pushFront, readList, writeList, RECENT_SEARCHES_KEY } from "@/lib/local-list";
import { sellerLabel } from "@/lib/format";
import { KATEGORI_LIST, TAG_GROUPS } from "@/lib/types";

const RECENT_MAX = 6;
const SUGGEST_DEBOUNCE_MS = 250;

type Option = {
  id: string;
  group: "Pencarian terakhir" | "Barang" | "Kategori" | "Toko";
  label: string;
  href: string;
  /** Recent searches are re-saved when picked, so they move back to the top. */
  term?: string;
};

function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}

function searchHref(term: string) {
  return `/?q=${encodeURIComponent(term)}`;
}

// Closed lists match locally: no round trip for "buk" to offer "Buku".
const LOCAL_FACETS = [
  ...KATEGORI_LIST.map((kategori) => ({ label: kategori, href: `/?kategori=${encodeURIComponent(kategori)}` })),
  ...TAG_GROUPS.flatMap((group) =>
    group.tags.map((tag) => ({ label: `#${tag}`, href: `/?tag=${encodeURIComponent(tag)}` }))
  ),
];

export default function SearchBar({
  autoFocus = false,
  shortcut = false,
}: {
  autoFocus?: boolean;
  /** Bind "/" to focus this field. Only one search bar on a page should own it. */
  shortcut?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [remote, setRemote] = useState<Option[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestId = useRef(0);
  // The header and /cari both render a search bar, so fixed ids would collide.
  const inputId = useId();
  const listId = useId();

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

  const term = q.trim();

  useEffect(() => {
    if (term.length < 2) return;
    const id = ++requestId.current;
    const timer = setTimeout(async () => {
      const supabase = createClient();
      const [itemResult, shopResult] = await Promise.all([
        // Same typo-tolerant matcher as the results page, so a suggestion never
        // promises something the search then fails to find.
        supabase
          .rpc("search_items", { term })
          // created_at must be selected to order by it: on an RPC result,
          // PostgREST sorts the projected columns, not the underlying table.
          .select("id, nama_barang, short_code, created_at")
          .eq("status", "tersedia")
          .eq("kind", "jual")
          .order("created_at", { ascending: false })
          .limit(5),
        shopHitsQuery(supabase, term, 3),
      ]);
      // A slower, older request must not overwrite the answer to a newer one.
      if (id !== requestId.current) return;
      // Suggestions are a shortcut; on failure the field still submits a full search.
      setRemote([
        ...((itemResult.data ?? []) as { id: string; nama_barang: string; short_code: string }[]).map((item) => ({
          id: `item-${item.id}`,
          group: "Barang" as const,
          label: item.nama_barang,
          href: `/u/${item.short_code}`,
        })),
        ...(shopResult.data ?? [])
          .filter((shop) => shop.slug)
          .map((shop) => ({
            id: `shop-${shop.id}`,
            group: "Toko" as const,
            label: sellerLabel(shop),
            href: `/toko/${shop.slug}`,
          })),
      ]);
    }, SUGGEST_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [term]);

  const lowered = term.toLowerCase();
  const options: Option[] =
    term.length < 2
      ? recent.map((saved) => ({
          id: `recent-${saved}`,
          group: "Pencarian terakhir",
          label: saved,
          href: searchHref(saved),
          term: saved,
        }))
      : [
          ...remote.filter((option) => option.group === "Barang"),
          ...LOCAL_FACETS.filter((facet) => facet.label.toLowerCase().includes(lowered))
            .slice(0, 3)
            .map((facet) => ({ id: `facet-${facet.label}`, group: "Kategori" as const, ...facet })),
          ...remote.filter((option) => option.group === "Toko"),
        ];
  const expanded = open && options.length > 0;

  function remember(saved: string) {
    setRecent(pushFront(RECENT_SEARCHES_KEY, saved, RECENT_MAX));
  }

  function go(href: string) {
    setOpen(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
    router.push(href);
  }

  function pick(option: Option) {
    if (option.term) {
      remember(option.term);
      setQ(option.term);
    }
    go(option.href);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (expanded && activeIndex >= 0) {
      pick(options[activeIndex]);
      return;
    }
    // Submitting keeps the other filters, so "jaket" inside Fashion stays in Fashion.
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    if (term) {
      params.set("q", term);
      remember(term);
    } else {
      params.delete("q");
    }
    go(`/?${params.toString()}`);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      if (expanded) setOpen(false);
      else e.currentTarget.blur();
      return;
    }
    if (!expanded || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    e.preventDefault();
    const step = e.key === "ArrowDown" ? 1 : -1;
    // -1 is the input itself, so arrowing past either end returns to typing.
    setActiveIndex((current) => {
      const next = current + step;
      if (next < -1) return options.length - 1;
      if (next >= options.length) return -1;
      return next;
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="relative w-full"
      onBlur={(e) => {
        // Clicking an option moves focus inside the form; leaving it closes the list.
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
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
        role="combobox"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={expanded && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
        autoComplete="off"
        autoFocus={autoFocus}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setActiveIndex(-1);
          setOpen(true);
          if (e.target.value.trim().length < 2) setRemote([]);
        }}
        onFocus={() => {
          setRecent(readList(RECENT_SEARCHES_KEY));
          setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        placeholder="Cari jaket, buku kuliah, kalkulator..."
        aria-keyshortcuts={shortcut ? "/" : undefined}
        className="peer w-full h-11 pl-10 pr-4 bg-secondary border border-transparent rounded-btn text-sm text-text-primary placeholder:text-text-secondary hover:border-border focus:bg-surface focus:border-border focus:outline-none focus:ring-2 focus:ring-primary/40 transition-colors"
      />
      {shortcut && !q && (
        <kbd
          aria-hidden="true"
          className="hidden lg:inline-flex absolute right-3 top-1/2 -translate-y-1/2 items-center justify-center w-6 h-6 rounded-md border border-border bg-surface text-xs font-body text-text-secondary pointer-events-none peer-focus:opacity-0 transition-opacity"
        >
          /
        </kbd>
      )}

      <div
        className={`${expanded ? "" : "hidden"} absolute left-0 right-0 top-full mt-2 z-50 rounded-card border border-border bg-surface shadow-lift py-2 animate-menu-in`}
      >
        <ul id={listId} role="listbox" aria-label="Saran pencarian">
          {options.map((option, index) => {
            const firstOfGroup = index === 0 || options[index - 1].group !== option.group;
            return (
              <li key={option.id} role="presentation">
                {firstOfGroup && (
                  <div
                    role="presentation"
                    className="flex items-center justify-between px-4 pt-2 pb-1 text-xs font-medium text-text-secondary"
                  >
                    {option.group}
                    {option.group === "Pencarian terakhir" && (
                      <button
                        type="button"
                        tabIndex={-1}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          writeList(RECENT_SEARCHES_KEY, []);
                          setRecent([]);
                        }}
                        className="text-primary-dark hover:underline underline-offset-4"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                )}
                <div
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  // mousedown would blur the input before click lands.
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(option)}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={`flex items-center gap-3 px-4 min-h-10 text-sm cursor-pointer ${
                    index === activeIndex ? "bg-secondary" : ""
                  }`}
                >
                  <OptionIcon group={option.group} />
                  <span className="truncate text-text-primary">{option.label}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </form>
  );
}

function OptionIcon({ group }: { group: Option["group"] }) {
  const common = {
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: "shrink-0 text-text-secondary",
  };
  if (group === "Pencarian terakhir")
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 8v4l2.5 2" />
      </svg>
    );
  if (group === "Toko")
    return (
      <svg {...common}>
        <path d="M4 10.5V19h16v-8.5M3 10l1.6-5h14.8L21 10a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z" />
      </svg>
    );
  if (group === "Kategori")
    return (
      <svg {...common}>
        <path d="M4 12.3V5h7.3l8.2 8.2-7.3 7.3L4 12.3z" />
        <circle cx="8" cy="8.5" r="1.3" />
      </svg>
    );
  return (
    <svg {...common}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4 4" />
    </svg>
  );
}
