"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { catalogQuery, PAGE_SIZE, type CatalogFilters } from "@/lib/catalog-query";
import ItemCard from "@/components/item-card";
import type { Item } from "@/lib/types";

type Cached = { items: Item[]; scrollY: number };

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
}: {
  initialItems: Item[];
  total: number;
  filters: CatalogFilters;
}) {
  const supabase = createClient();
  const [items, setItems] = useState<Item[]>(initialItems);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const sentinel = useRef<HTMLDivElement | null>(null);
  const restored = useRef(false);

  const key = cacheKey(filters);
  const done = items.length >= total;

  // Going back to a feed that has loaded five pages and landing at the top is
  // the single most annoying thing about infinite scroll, so the loaded items
  // and the scroll offset travel together in sessionStorage.
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    try {
      const raw = sessionStorage.getItem(key);
      if (!raw) return;
      const cached = JSON.parse(raw) as Cached;
      if (cached.items.length > initialItems.length) {
        // Cannot run during render: sessionStorage does not exist on the server,
        // and seeding state from it would desync the hydrated markup.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setItems(cached.items);
        requestAnimationFrame(() => window.scrollTo(0, cached.scrollY));
      }
    } catch {
      // a corrupt or full sessionStorage just means no restore
    }
  }, [key, initialItems.length]);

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

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
        {items.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </div>

      <div ref={sentinel} aria-hidden="true" className="h-px" />

      <div className="mt-8 flex flex-col items-center gap-3" aria-live="polite">
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6 w-full">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] skeleton rounded-card" />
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
