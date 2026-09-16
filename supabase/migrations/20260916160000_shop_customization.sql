alter table public.profiles
  add column slug text unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$'),
  add column shop_name text check (char_length(shop_name) <= 40),
  add column bio text check (char_length(bio) <= 160),
  add column avatar_url text,
  add column banner_url text,
  add column accent text not null default 'rose'
    check (accent in ('rose', 'sage', 'lavender', 'amber', 'sky', 'clay')),
  add column instagram text check (instagram ~ '^[A-Za-z0-9._]{1,30}$'),
  add column cod_area text check (char_length(cod_area) <= 60);

create or replace function private.slugify(source text)
returns text
language sql
immutable
as $$
  select trim(both '-' from regexp_replace(lower(coalesce(source, '')), '[^a-z0-9]+', '-', 'g'));
$$;

-- Slugs are the shop's public address, so a collision must never block signup:
-- fall back to a numeric suffix, then to the user id.
create or replace function private.unique_slug(source text, for_id uuid)
returns text
language plpgsql
security definer set search_path = public
as $$
declare
  base text := private.slugify(source);
  candidate text;
  n int := 1;
begin
  if char_length(base) < 3 then
    base := 'toko-' || base;
  end if;
  base := left(base, 24);
  base := trim(both '-' from base);
  candidate := base;

  while exists (select 1 from public.profiles where slug = candidate and id is distinct from for_id) loop
    n := n + 1;
    candidate := left(base, 24) || '-' || n;
    if n > 50 then
      candidate := 'toko-' || replace(for_id::text, '-', '');
      candidate := left(candidate, 30);
      exit;
    end if;
  end loop;

  return candidate;
end;
$$;
revoke execute on function private.slugify(text) from public, anon, authenticated;
revoke execute on function private.unique_slug(text, uuid) from public, anon, authenticated;

update public.profiles
  set slug = private.unique_slug(nama, id)
  where slug is null;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  display_name text;
begin
  if new.email !~* '^[A-Za-z0-9._%+-]+@mhs\.unsoed\.ac\.id$' then
    raise exception 'Signup ditolak: hanya email kampus @mhs.unsoed.ac.id yang diizinkan';
  end if;

  display_name := coalesce(new.raw_user_meta_data->>'nama', split_part(new.email, '@', 1));

  insert into public.profiles (id, email, nama, email_verified_at, slug)
  values (
    new.id,
    new.email,
    display_name,
    new.email_confirmed_at,
    private.unique_slug(display_name, new.id)
  );

  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- These columns are the shop's public face, so anon needs to read them.
grant select (slug, shop_name, bio, avatar_url, banner_url, accent, instagram, cod_area)
  on public.profiles to anon, authenticated;
grant update (shop_name, bio, avatar_url, banner_url, accent, instagram, cod_area, slug)
  on public.profiles to authenticated;
