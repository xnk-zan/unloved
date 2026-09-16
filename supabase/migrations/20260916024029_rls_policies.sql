alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.reports enable row level security;

-- profiles
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (auth.uid() = id or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin));
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- items
create policy "items_select_public_or_owner_or_admin" on public.items
  for select using (
    status = 'tersedia'
    or user_id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin)
  );
create policy "items_insert_own" on public.items
  for insert with check (user_id = auth.uid());
create policy "items_update_own_or_admin" on public.items
  for update using (
    user_id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin)
  );
create policy "items_delete_own_or_admin" on public.items
  for delete using (
    user_id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin)
  );

-- reports
create policy "reports_insert_anyone" on public.reports
  for insert with check (true);
create policy "reports_select_admin" on public.reports
  for select using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin));
create policy "reports_update_admin" on public.reports
  for update using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin));
