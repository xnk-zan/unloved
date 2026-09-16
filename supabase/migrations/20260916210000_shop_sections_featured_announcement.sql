alter table public.profiles
  add column announcement text check (char_length(announcement) <= 120),
  add column section_order text[] check (
    section_order is null
    or section_order <@ array['pengumuman', 'unggulan', 'etalase']::text[]
  );

grant select (announcement, section_order) on public.profiles to anon, authenticated;
grant update (announcement, section_order) on public.profiles to authenticated;

create table public.shop_sections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  nama text not null check (char_length(nama) between 1 and 30),
  position smallint not null default 0,
  created_at timestamptz not null default now()
);
create index shop_sections_user_id_idx on public.shop_sections(user_id);

alter table public.shop_sections enable row level security;

create policy "shop_sections_select_public" on public.shop_sections
  for select using (true);
create policy "shop_sections_insert_own" on public.shop_sections
  for insert with check (user_id = auth.uid() and private.can_post());
create policy "shop_sections_update_own" on public.shop_sections
  for update using (user_id = auth.uid());
create policy "shop_sections_delete_own" on public.shop_sections
  for delete using (user_id = auth.uid());

alter table public.items
  add column section_id uuid references public.shop_sections(id) on delete set null,
  add column featured_rank smallint check (featured_rank between 1 and 3);

-- One item per rank per seller, so "at most three pinned" is enforced by the
-- database rather than trusted to the form.
create unique index items_featured_rank_unique
  on public.items (user_id, featured_rank)
  where featured_rank is not null;
