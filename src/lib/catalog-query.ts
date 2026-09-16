import type { SupabaseClient } from "@supabase/supabase-js";
import { jakartaToday } from "@/lib/shop-hours";

export const PAGE_SIZE = 20;

export type CatalogFilters = {
  kategori?: string;
  q?: string;
  sort?: string;
};

/**
 * Shared by the server's first page and the client's later ones. Kept in one
 * place because the two drifting apart would silently show different items
 * above and below the fold.
 */
export function catalogQuery(
  supabase: SupabaseClient,
  filters: CatalogFilters,
  from: number,
  to: number
) {
  // !inner so the vacation filter drops the item, not just the embedded profile
  let query = supabase
    .from("items")
    .select("*, profiles!inner(id, nama, email_verified_at, vacation_until)", { count: "exact" })
    .eq("status", "tersedia")
    .or(`vacation_until.is.null,vacation_until.lt.${jakartaToday()}`, {
      referencedTable: "profiles",
    });

  if (filters.kategori) query = query.eq("kategori", filters.kategori);
  if (filters.q) query = query.ilike("nama_barang", `%${filters.q}%`);

  if (filters.sort === "harga-rendah") query = query.order("harga", { ascending: true });
  else if (filters.sort === "harga-tinggi") query = query.order("harga", { ascending: false });
  else query = query.order("created_at", { ascending: false });

  // A second, unique key keeps paging stable when many rows share a sort value.
  return query.order("id", { ascending: true }).range(from, to);
}
