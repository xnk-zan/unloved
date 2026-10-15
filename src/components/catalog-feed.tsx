"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { catalogQuery, PAGE_SIZE, type CatalogFilters } from "@/lib/catalog-query";
import ItemCard from "@/components/item-card";
import SellTile from "@/components/sell-tile";
import type { Item } from "@/lib/types";

type Cached = { items: Item[]; scrollY: number };

const SELL_TILE_BELOW = 12;

// Built from every field rather than a hand-listed few, so adding a filter
// cannot silently share a cached page with a different result set.
function cacheKey(filters: CatalogFilters) {
  const entries = Object.entries(filters)
    .filter(([, value]) => value !== undefined && value !== "")
    .sort(([a], [b]) => a.localeCompare(b));
  return `catalog:${JSON.stringify(entries)}`;
}

export default function CatalogFeed({
  initialItems,
  total,
  filters,
  sidebar = false,
}: {
  initialItems: Item[];
  total: number;
  filters: CatalogFilters;
  /** The sidebar takes a column's width, so the grid runs one column fewer. */
  sidebar?: boolean;
}) {
  const supabase = createClient();
  const [items, setItems] = useState<Item[]>(initialItems);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // Belt-and-suspenders against a wrong `total`: an empty page means there is
  // nothing left to fetch regardless of what the count said.
  const [exhausted, setExhausted] = useState(false);
  const sentinel = useRef<HTMLDivElement | null>(null);

  const key = cacheKey(filters);
  const done = items.length >= total || exhausted;

  // A category/sort/filter change reaches this component as new props on the
  // SAME instance — CategoryTabs and FilterSheet both do a client-side
  // router.push, and Next does not remount the tree just because searchParams
  // changed. Without this, `items` stayed pinned to whatever was on screen
  // before the change: the URL would update but the grid would not, until a
  // scroll happened to trigger loadMore and append the new filter's results
  // after the stale old ones.
  //
  // Keyed on the filter combination rather than on every `initialItems`
  // change, so an ISR revalidation resending the same first page does not
  // wipe out pages the user has already scrolled to load, and going back to
  // an already-visited filter restores its saved scroll position exactly
  // like landing on it fresh from a link would.
  const restoredKey = useRef<string | null>(null);
  useEffect(() => {
    if (restoredKey.current === key) return;
    restoredKey.current = key;
    setExhausted(false);
    setError("");

    try {
      const raw = sessionStorage.getItem(key);
      if (raw) {
        const cached = JSON.parse(raw) as Cached;
        if (cached.items.length > initialItems.length) {
          // Cannot run during render: sessionStorage does not exist on the
          // server, and seeding state from it would desync hydrated markup.
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setItems(cached.items);
          requestAnimationFrame(() => window.scrollTo(0, cached.scrollY));
          return;
        }
      }
    } catch {
      // a corrupt or full sessionStorage just means no restore
    }

    setItems(initialItems);
  }, [key, initialItems]);

  useEffect(() => {
    function save() {
      try {
        sessionStorage.setItem(key, JSON.stringify({ items, scrollY: window.scrollY }));
      } catch {
        // quota exceeded: the feed still works, it just will not restore
      }
    }
    window.addEventListener("pagehide", save);
    return () => {
      save();
      window.removeEventListener("pagehide", save);
    };
  }, [items, key]);

  const loadMore = useCallback(async () => {
    if (loading || done) return;
    setLoading(true);
    setError("");

    const from = items.length;
    const { data, error: queryError } = await catalogQuery(
      supabase,
      filters,
      from,
      from + PAGE_SIZE - 1
    );

    setLoading(false);
    if (queryError) {
      setError("Gagal memuat barang berikutnya.");
      return;
    }

    const next = (data as Item[]) ?? [];
    if (next.length === 0) setExhausted(true);
    // Filters can change under a slow request; drop anything already shown.
    setItems((prev) => {
      const seen = new Set(prev.map((i) => i.id));
      return [...prev, ...next.filter((i) => !seen.has(i.id))];
    });
  }, [loading, done, items.length, supabase, filters]);

  useEffect(() => {
    const node = sentinel.current;
    if (!node || done) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { rootMargin: "400px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMore, done]);

  const gridClass = `grid grid-cols-2 md:grid-cols-3 gap-4 lg:gap-6 ${
    sidebar ? "lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5" : "lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6"
  }`;

  return (
    <>
      <div className={gridClass}>
        {items.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
        {/* A thin catalogue should end in an invitation, not a ragged half-row. */}
        {done && items.length < SELL_TILE_BELOW && <SellTile />}
      </div>

      <div ref={sentinel} aria-hidden="true" className="h-px" />

      {/* Margin only when there is something to show; an empty status row was
          adding dead space between a finished grid and the footer. */}
      <div
        className={`flex flex-col items-center gap-3 ${
          loading || error || !done || items.length > PAGE_SIZE ? "mt-8" : ""
        }`}
        aria-live="polite"
      >
        {loading && (
          <div className={`${gridClass} w-full`}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-square skeleton rounded-card" />
            ))}
          </div>
        )}

        {error && <p className="text-warning text-sm">{error}</p>}

        {/* The observer covers scrolling; this covers keyboards and screen readers. */}
        {!done && (
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            className="pressable inline-flex items-center px-5 py-3 rounded-btn border border-border text-sm font-medium text-text-primary hover:bg-border/30 transition-colors min-h-[44px] disabled:opacity-60"
          >
            {loading ? "Memuat..." : "Muat lagi"}
          </button>
        )}

        {done && items.length > PAGE_SIZE && (
          <p className="text-text-secondary text-sm">Sudah sampai ujung katalog.</p>
        )}
      </div>
    </>
  );
}
