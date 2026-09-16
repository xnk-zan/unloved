alter table public.profiles
  add column accent_hex text check (accent_hex ~ '^#[0-9a-fA-F]{6}$'),
  add column about text check (char_length(about) <= 1000),
  add column wa_template text check (char_length(wa_template) <= 300),
  add column payment_methods text[] check (
    payment_methods is null
    or payment_methods <@ array['cod', 'transfer', 'qris', 'ewallet']::text[]
  ),
  -- One pinned column per platform rather than a free-form URL blob: each host
  -- is checked, so none of these can become a redirect to somewhere else.
  add column shopee_url text check (shopee_url ~ '^https://(www\.)?(shopee\.co\.id|s\.shopee\.co\.id)/'),
  add column tokopedia_url text check (tokopedia_url ~ '^https://(www\.)?tokopedia\.com/'),
  add column tiktok_username text check (tiktok_username ~ '^[A-Za-z0-9._]{1,24}$'),
  add column linktree_url text check (linktree_url ~ '^https://linktr\.ee/');

grant select (accent_hex, about, wa_template, payment_methods, shopee_url, tokopedia_url, tiktok_username, linktree_url)
  on public.profiles to anon, authenticated;
grant update (accent_hex, about, wa_template, payment_methods, shopee_url, tokopedia_url, tiktok_username, linktree_url)
  on public.profiles to authenticated;
