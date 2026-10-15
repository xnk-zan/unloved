"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { readList, writeList, GUEST_FAVORITES_KEY } from "@/lib/local-list";
import { useToast } from "@/components/toast";

type Favorites = {
  ids: ReadonlySet<string>;
  /** False until the saved set is known, so hearts don't flash empty then full. */
  ready: boolean;
  toggle: (itemId: string) => void;
};

const FavoritesContext = createContext<Favorites>({
  ids: new Set(),
  ready: false,
  toggle: () => {},
});

export function useFavorites() {
  return useContext(FavoritesContext);
}

const GUEST_MAX = 100;

/**
 * Saved items for everyone. Signed in, the favorites table is the truth;
 * as a guest, localStorage holds them until sign-in, when they are merged into
 * the account and the local copy is cleared.
 */
export default function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const toast = useToast();
  const [ids, setIds] = useState<ReadonlySet<string>>(new Set());
  const [ready, setReady] = useState(false);
  const userId = useRef<string | null>(null);

  const load = useCallback(async (uid: string | null) => {
    const supabase = createClient();
    userId.current = uid;

    if (!uid) {
      setIds(new Set(readList(GUEST_FAVORITES_KEY)));
      setReady(true);
      return;
    }

    const guest = readList(GUEST_FAVORITES_KEY);
    if (guest.length > 0) {
      // ignoreDuplicates: an item saved both as guest and on the account is fine.
      const { error } = await supabase
        .from("favorites")
        .upsert(
          guest.map((itemId) => ({ user_id: uid, item_id: itemId })),
          { onConflict: "user_id,item_id", ignoreDuplicates: true }
        );
      // Keep the local copy on failure so the next sign-in can try again.
      if (!error) writeList(GUEST_FAVORITES_KEY, []);
    }

    const { data, error } = await supabase.from("favorites").select("item_id");
    if (error) toast("Barang yang kamu simpan gagal dimuat.", "error");
    setIds(new Set((data ?? []).map((row) => row.item_id as string)));
    setReady(true);
  }, [toast]);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => load(data.user?.id ?? null));
    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session?.user.id !== userId.current) load(session?.user.id ?? null);
      if (event === "SIGNED_OUT") load(null);
    });
    return () => subscription.subscription.unsubscribe();
  }, [load]);

  const toggle = useCallback(
    async (itemId: string) => {
      const saving = !ids.has(itemId);
      const apply = (on: boolean) =>
        setIds((current) => {
          const next = new Set(current);
          if (on) next.add(itemId);
          else next.delete(itemId);
          return next;
        });
      apply(saving);

      const uid = userId.current;
      if (!uid) {
        const list = readList(GUEST_FAVORITES_KEY).filter((id) => id !== itemId);
        writeList(GUEST_FAVORITES_KEY, saving ? [itemId, ...list].slice(0, GUEST_MAX) : list);
        return;
      }

      const supabase = createClient();
      const { error } = saving
        ? await supabase.from("favorites").insert({ user_id: uid, item_id: itemId })
        : await supabase.from("favorites").delete().eq("user_id", uid).eq("item_id", itemId);
      if (error) {
        apply(!saving);
        toast(saving ? "Gagal menyimpan barang. Coba lagi." : "Gagal menghapus dari simpanan.", "error");
      }
    },
    [ids, toast]
  );

  const value = useMemo(() => ({ ids, ready, toggle }), [ids, ready, toggle]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
