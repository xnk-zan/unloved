import type { SupabaseClient } from "@supabase/supabase-js";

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
  // A holidaying seller is flagged on the card, not filtered out: hiding the
  // items breaks every listing link already shared in a WhatsApp group.
  // !inner stays so the card can count on an embedded profile being there.
  let query = supabase
    .from("items")
    .select(
      "*, profiles!inner(id, nama, shop_name, email_verified_at, vacation_until, opening_hours)",
      { count: "exact" }
    )
    .eq("status", "tersedia");

  if (filters.kategori) query = query.eq("kategori", filters.kategori);
  if (filters.q) query = query.ilike("nama_barang", `%${filters.q}%`);

  if (filters.sort === "harga-rendah") query = query.order("harga", { ascending: true });
  else if (filters.sort === "harga-tinggi") query = query.order("harga", { ascending: false });
  else query = query.order("created_at", { ascending: false });

  // A second, unique key keeps paging stable when many rows share a sort value.
  return query.order("id", { ascending: true }).range(from, to);
}
