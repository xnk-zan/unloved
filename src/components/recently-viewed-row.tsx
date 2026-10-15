"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ITEM_CARD_SELECT } from "@/lib/catalog-query";
import { readList, writeList, RECENTLY_VIEWED_KEY } from "@/lib/local-list";
import ItemRow from "@/components/item-row";
import ItemCard from "@/components/item-card";
import type { Item } from "@/lib/types";

/** "Terakhir dilihat": this browser's own history, so it renders client-side only. */
export default function RecentlyViewedRow() {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    const ids = readList(RECENTLY_VIEWED_KEY);
    if (ids.length === 0) return;

    createClient()
      .from("items")
      .select(ITEM_CARD_SELECT)
      .in("id", ids)
      .eq("kind", "jual")
      .in("status", ["tersedia", "terjual"])
      .then(({ data }) => {
        // A personal convenience row: on failure it simply stays hidden.
        const rows = (data as Item[] | null) ?? [];
        const byId = new Map(rows.map((row) => [row.id, row]));
        const ordered = ids.flatMap((id) => byId.get(id) ?? []);
        // Forget deleted or hidden listings so they stop costing a lookup.
        if (ordered.length !== ids.length) writeList(RECENTLY_VIEWED_KEY, ordered.map((row) => row.id));
        setItems(ordered);
      });
  }, []);

  if (items.length === 0) return null;

  return (
    <ItemRow title="Terakhir dilihat">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </ItemRow>
  );
}
