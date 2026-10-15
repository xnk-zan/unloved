-- Marketplace signals: saved items, per-item view counts, and a seller's sold
-- count. Counters are written only by the database itself; nothing a client
-- sends can set them.

-- Favorites ----------------------------------------------------------------

create table public.favorites (
  user_id uuid not null references auth.users (id) on delete cascade,
  item_id uuid not null references public.items (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create index favorites_item_id_idx on public.favorites (item_id);

alter table public.favorites enable row level security;

create policy "favorites_select_own" on public.favorites
  for select to authenticated using (user_id = (select auth.uid()));
create policy "favorites_insert_own" on public.favorites
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "favorites_delete_own" on public.favorites
  for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.favorites from anon;
revoke update on public.favorites from authenticated;

-- Item views ---------------------------------------------------------------

alter table public.items add column view_count integer not null default 0;

create index items_view_count_idx on public.items (view_count desc)
  where status = 'tersedia' and kind = 'jual';

-- One row per item, visitor and Jakarta day: the same person refreshing all
-- afternoon counts once. Reachable only through record_item_view().
create table public.item_views (
  item_id uuid not null references public.items (id) on delete cascade,
  day date not null,
  visitor_hash text not null,
  primary key (item_id, day, visitor_hash)
);

alter table public.item_views enable row level security;
revoke all on public.item_views from anon, authenticated;

-- items has no column grants, so an owner can UPDATE any column of their own
-- listing. This keeps view_count out of reach: inserts start at zero, and an
-- update only moves it when record_item_view() has flagged the transaction.
create or replace function private.guard_item_view_count()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    new.view_count := 0;
  elsif new.view_count is distinct from old.view_count
    and coalesce(current_setting('unloved.view_bump', true), '') <> 'on' then
    new.view_count := old.view_count;
  end if;
  return new;
end;
$$;
revoke execute on function private.guard_item_view_count() from public, anon, authenticated;

create trigger items_guard_view_count
  before insert or update on public.items
  for each row execute function private.guard_item_view_count();

create or replace function public.record_item_view(item uuid, visitor text)
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  inserted integer;
begin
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

revoke execute on function public.record_item_view(uuid, text) from public;
grant execute on function public.record_item_view(uuid, text) to anon, authenticated;

-- Seller sold count --------------------------------------------------------

-- profiles uses column grants, and sold_count is deliberately not granted, so
-- only this trigger writes it.
alter table public.profiles add column sold_count integer not null default 0;

create or replace function private.refresh_sold_count()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  seller uuid;
begin
  for seller in
    select distinct u from (values
      (case when tg_op <> 'INSERT' then old.user_id end),
      (case when tg_op <> 'DELETE' then new.user_id end)
    ) as touched (u)
    where u is not null
  loop
    update public.profiles
    set sold_count = (
      select count(*) from public.items
      where user_id = seller and status = 'terjual' and kind = 'jual'
    )
    where id = seller;
  end loop;
  return null;
end;
$$;
revoke execute on function private.refresh_sold_count() from public, anon, authenticated;

create trigger items_refresh_sold_count
  after insert or delete or update of status, user_id, kind on public.items
  for each row execute function private.refresh_sold_count();

update public.profiles p
set sold_count = (
  select count(*) from public.items i
  where i.user_id = p.id and i.status = 'terjual' and i.kind = 'jual'
);
