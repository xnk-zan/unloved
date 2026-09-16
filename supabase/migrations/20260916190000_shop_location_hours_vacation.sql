-- A free-text URL behind a button labelled "Google Maps" is an open redirect,
-- so the allowed hosts are pinned here as well as in the client.
alter table public.profiles
  add column has_physical_shop boolean not null default false,
  add column maps_url text check (
    maps_url ~ '^https://(www\.)?(google\.[a-z]{2,3}(\.[a-z]{2})?/maps|maps\.google\.[a-z]{2,3}(\.[a-z]{2})?|maps\.app\.goo\.gl|goo\.gl/maps)([/?#]|$)'
  ),
  add column shop_address text check (char_length(shop_address) <= 120),
  add column opening_hours jsonb check (opening_hours is null or jsonb_typeof(opening_hours) = 'object'),
  add column vacation_until date;

grant select (has_physical_shop, maps_url, shop_address, opening_hours, vacation_until)
  on public.profiles to anon, authenticated;
grant update (has_physical_shop, maps_url, shop_address, opening_hours, vacation_until)
  on public.profiles to authenticated;
