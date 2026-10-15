import type { SupabaseClient } from "@supabase/supabase-js";
import { jakartaToday } from "@/lib/shop-hours";

export const PAGE_SIZE = 20;

/** Everything an ItemCard reads, embedded profile included. */
export const ITEM_CARD_SELECT =
  "*, profiles!inner(id, nama, shop_name, slug, email_verified_at, vacation_until, opening_hours, kabupaten, kecamatan, fakultas, jurusan)";

export type CatalogFilters = {
  kategori?: string;
  kondisi?: string;
  tag?: string;
  kabupaten?: string;
  fakultas?: string;
  hargaMin?: number;
  hargaMax?: number;
  q?: string;
  sort?: string;
};

/**
 * A search box is not a query language. `%` and `_` are LIKE wildcards, and
 * PostgREST's or() grammar gives meaning to commas, parentheses and quotes — so
 * a buyer typing "jaket, celana" used to truncate the filter instead of
 * searching for that text.
 *
 * Two stages, in this order: escape for LIKE, then wrap in PostgREST's quoted
 * value syntax. The second stage doubles the backslashes the first added, which
 * is correct — PostgREST unquotes them back to one before LIKE sees them.
 */
export function ilikeOrValue(term: string) {
  const pattern = `%${term.replace(/[\\%_]/g, (ch) => `\\${ch}`)}%`;
  return `"${pattern.replace(/[\\"]/g, (ch) => `\\${ch}`)}"`;
}

/**
 * The or() filter matching a search term against an item's name and
 * description. Tags are deliberately not searched as text: they are a closed
 * list, so a tag is reached by tapping it, which sets an exact `tag` filter
 * rather than a substring match that would let "Tas" hit "Alat Tulis".
 */
export function itemSearchFilter(term: string) {
  const value = ilikeOrValue(term);
  return `nama_barang.ilike.${value},deskripsi.ilike.${value}`;
}

/** The or() filter matching a search term against a seller's name and shop name. */
export function shopSearchFilter(term: string) {
  const value = ilikeOrValue(term);
  return `nama.ilike.${value},shop_name.ilike.${value}`;
}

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
    .select(ITEM_CARD_SELECT, { count: "exact" })
    .eq("status", "tersedia")
    // Want-to-buy posts live in the same table pointing the other way; the
    // catalogue is the sell side of the marketplace.
    .eq("kind", "jual");

  if (filters.kategori) query = query.eq("kategori", filters.kategori);
  if (filters.kondisi) query = query.eq("kondisi", filters.kondisi);
  if (filters.tag) query = query.contains("tags", [filters.tag]);
  // Location and faculty live on the seller, so these filter the embedded row.
  if (filters.kabupaten) query = query.eq("profiles.kabupaten", filters.kabupaten);
  if (filters.fakultas) query = query.eq("profiles.fakultas", filters.fakultas);
  if (filters.hargaMin !== undefined) query = query.gte("harga", filters.hargaMin);
  if (filters.hargaMax !== undefined) query = query.lte("harga", filters.hargaMax);
  if (filters.q) query = query.or(itemSearchFilter(filters.q));

  if (filters.sort === "harga-rendah") query = query.order("harga", { ascending: true });
  else if (filters.sort === "harga-tinggi") query = query.order("harga", { ascending: false });
  else query = query.order("created_at", { ascending: false });

  // A second, unique key keeps paging stable when many rows share a sort value.
  return query.order("id", { ascending: true }).range(from, to);
}

/** The latest sold listings: proof the marketplace actually moves things. */
export function recentlySoldQuery(supabase: SupabaseClient, limit: number) {
  return supabase
    .from("items")
    .select(ITEM_CARD_SELECT)
    .eq("status", "terjual")
    .eq("kind", "jual")
    .order("created_at", { ascending: false })
    .limit(limit);
}

/** Open want-to-buy posts, newest first, shared by /dicari and the catalogue row. */
export function openRequestsQuery(supabase: SupabaseClient, limit: number) {
  return (
    supabase
      .from("items")
      .select(ITEM_CARD_SELECT)
      .eq("kind", "cari")
      .eq("status", "tersedia")
      // An expired request is noise: the deadline has passed and nobody is still
      // waiting for an answer. Requests with no deadline never expire.
      .or(`deadline.is.null,deadline.gte.${jakartaToday()}`)
      .order("created_at", { ascending: false })
      .limit(limit)
  );
}

/**
 * Shops whose name matches a search: a query like "UNSOED" or a seller's name
 * finds nothing among item names alone.
 */
export function shopHitsQuery(supabase: SupabaseClient, term: string, limit: number) {
  return supabase
    .from("profiles")
    .select("id, nama, slug, shop_name, avatar_url, email_verified_at, opening_hours, vacation_until")
    .eq("is_suspended", false)
    .or(shopSearchFilter(term))
    .limit(limit);
}

/** Reads the catalogue filters out of a URL's search params. */
export function parseCatalogFilters(sp: {
  [key: string]: string | string[] | undefined;
}): CatalogFilters {
  const str = (key: string) => (typeof sp[key] === "string" ? (sp[key] as string) : "");
  // A blank or non-numeric price box means "no bound", not zero.
  const num = (key: string) => {
    const parsed = Number(str(key));
    return str(key) && Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
  };

  return {
    kategori: str("kategori"),
    kondisi: str("kondisi"),
    tag: str("tag"),
    kabupaten: str("kabupaten"),
    fakultas: str("fakultas"),
    hargaMin: num("hargaMin"),
    hargaMax: num("hargaMax"),
    q: str("q"),
    sort: str("sort") || "terbaru",
  };
}
