-- The view and shop-event counters were callable straight from the public
-- API, so anyone could inflate them by inventing visitor hashes. These
-- versions take a shared secret that only the Next.js server holds
-- (EVENT_BEACON_SECRET); the value itself is inserted outside migrations so
-- it never lands in the repository:
--   insert into private.app_secrets (name, value) values ('event_beacon', '<secret>');

create table private.app_secrets (
  name text primary key,
  value text not null
);
revoke all on private.app_secrets from public, anon, authenticated;

create or replace function private.beacon_secret_ok(secret text)
returns boolean
language sql
stable
security definer set search_path = private
as $$
  select exists (
    select 1 from private.app_secrets where name = 'event_beacon' and value = secret
  )
$$;
revoke execute on function private.beacon_secret_ok(text) from public, anon, authenticated;

create or replace function public.record_item_view(item uuid, visitor text, secret text)
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  inserted integer;
begin
  if not private.beacon_secret_ok(secret) then
    return;
  end if;

  -- A seller checking their own listing is not interest from a buyer, and a
  -- hidden listing has no public audience to count.
  if not exists (
    select 1 from public.items
    where id = item
      and status in ('tersedia', 'terjual')
      and user_id is distinct from auth.uid()
  ) then
    return;
  end if;

  insert into public.item_views (item_id, day, visitor_hash)
  values (item, (now() at time zone 'Asia/Jakarta')::date, left(visitor, 64))
  on conflict do nothing;
  get diagnostics inserted = row_count;

  if inserted > 0 then
    perform set_config('unloved.view_bump', 'on', true);
    update public.items set view_count = view_count + 1 where id = item;
    perform set_config('unloved.view_bump', 'off', true);
  end if;
end;
$$;
revoke execute on function public.record_item_view(uuid, text, text) from public;
grant execute on function public.record_item_view(uuid, text, text) to anon, authenticated;

create or replace function public.record_shop_event(shop uuid, visitor text, event_kind text, secret text)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  if not private.beacon_secret_ok(secret) then
    return;
  end if;

  insert into public.shop_events (profile_id, day, visitor_hash, kind)
  values (shop, (now() at time zone 'Asia/Jakarta')::date, left(visitor, 64), event_kind)
  on conflict do nothing;
end;
$$;
revoke execute on function public.record_shop_event(uuid, text, text, text) from public;
grant execute on function public.record_shop_event(uuid, text, text, text) to anon, authenticated;
