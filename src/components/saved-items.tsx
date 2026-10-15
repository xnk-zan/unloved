"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { ITEM_CARD_SELECT } from "@/lib/catalog-query";
import { useFavorites } from "@/components/favorites-provider";
import ItemCard from "@/components/item-card";
import OtterMascot from "@/components/otter-mascot";
import type { Item } from "@/lib/types";

const GRID = "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-6";

export default function SavedItems() {
  const { ids, ready } = useFavorites();
  const [items, setItems] = useState<Item[] | null>(null);
  const [failed, setFailed] = useState(false);
  // Fetched once per visit; unsaving a card just hides it, so the grid doesn't
  // re-query on every heart tap.
  const fetched = useRef(false);

  const load = useCallback(async (wanted: string[]) => {
    setFailed(false);
    if (wanted.length === 0) {
      setItems([]);
      return;
    }
    const { data, error } = await createClient()
      .from("items")
      .select(ITEM_CARD_SELECT)
      .in("id", wanted)
      .in("status", ["tersedia", "terjual"])
      .order("created_at", { ascending: false });
    if (error) {
      setFailed(true);
      return;
    }
    setItems((data as Item[] | null) ?? []);
  }, []);

  useEffect(() => {
    if (!ready || fetched.current) return;
    fetched.current = true;
    load([...ids]);
  }, [ready, ids, load]);

  if (failed) {
    return (
      <div role="alert" className="flex flex-col items-center text-center py-20">
        <p className="text-lg font-semibold text-text-primary">Daftar simpanan gagal dimuat</p>
        <p className="text-text-secondary mt-1">Periksa koneksi, lalu coba lagi.</p>
        <button
          type="button"
          onClick={() => load([...ids])}
          className="pressable mt-4 inline-flex items-center px-5 rounded-btn border border-border bg-surface text-sm font-semibold text-text-primary hover:bg-secondary min-h-[44px]"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  if (items === null) {
    return (
      <div className={GRID} aria-busy="true" aria-label="Memuat barang tersimpan">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-2">
            <div className="aspect-square skeleton rounded-card" />
            <div className="h-4 w-1/3 skeleton rounded" />
            <div className="h-4 w-3/4 skeleton rounded" />
          </div>
        ))}
      </div>
    );
  }

  const visible = items.filter((item) => ids.has(item.id));

  if (visible.length === 0) {
    return (
      <div className="flex flex-col items-center text-center py-16">
        <OtterMascot pose="phone" size={150} className="mb-4" />
        <h2 className="text-xl font-semibold text-text-primary">Belum ada yang disimpan</h2>
        <p className="text-text-secondary max-w-sm mt-1">
          Ketuk ikon hati di kartu barang untuk menyimpannya di sini, biar gampang dibandingkan
          nanti.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-on-primary text-sm font-semibold px-5 rounded-btn transition-colors min-h-[44px]"
        >
          Jelajahi katalog
        </Link>
      </div>
    );
  }

  return (
    <div className={GRID}>
      {visible.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </div>
  );
}
