-- One row per shop, per day, per visitor, per kind. Refreshes and WhatsApp
-- link previews collapse into the row that already exists, so a seller sees
-- people rather than page loads.
create table public.shop_events (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  day date not null,
  visitor_hash text not null,
  kind text not null check (kind in ('view', 'wa')),
  primary key (profile_id, day, visitor_hash, kind)
);

alter table public.shop_events enable row level security;

-- Only the shop owner reads their own numbers; nobody writes directly.
create policy "shop_events_select_own" on public.shop_events
  for select using (profile_id = auth.uid());

create or replace function public.record_shop_event(shop uuid, visitor text, event_kind text)
returns void
language sql
security definer set search_path = public
as $$
  insert into public.shop_events (profile_id, day, visitor_hash, kind)
  values (shop, (now() at time zone 'Asia/Jakarta')::date, left(visitor, 64), event_kind)
  on conflict do nothing;
$$;

revoke execute on function public.record_shop_event(uuid, text, text) from public;
grant execute on function public.record_shop_event(uuid, text, text) to anon, authenticated;
