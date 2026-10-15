-- Typo-tolerant item search. A substring match still wins outright; trigram
-- word similarity catches "sepatu nkie" and "kalkulatr" that ILIKE misses.

create extension if not exists pg_trgm with schema extensions;

create index items_nama_barang_trgm_idx on public.items
  using gin (nama_barang extensions.gin_trgm_ops);

-- Returns rows of items, so PostgREST can still embed the seller, filter,
-- count, order and page on top of it exactly as on the table. Invoker rights:
-- the items RLS policies apply unchanged. strpos instead of ILIKE so the term
-- needs no wildcard escaping.
-- ponytail: 0.4 similarity threshold picked by hand; tune once there is real
-- query traffic to look at.
create or replace function public.search_items(term text)
returns setof public.items
language sql
stable
set search_path = public, extensions
as $$
  select *
  from public.items
  where strpos(lower(nama_barang), lower(term)) > 0
     or strpos(lower(coalesce(deskripsi, '')), lower(term)) > 0
     or word_similarity(lower(term), lower(nama_barang)) > 0.4
$$;

revoke execute on function public.search_items(text) from public;
grant execute on function public.search_items(text) to anon, authenticated;
