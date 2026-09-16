create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;
revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

drop policy "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

drop policy "items_select_public_or_owner_or_admin" on public.items;
create policy "items_select_public_or_owner_or_admin" on public.items
  for select using (status = 'tersedia' or user_id = auth.uid() or public.is_admin());

drop policy "items_update_own_or_admin" on public.items;
create policy "items_update_own_or_admin" on public.items
  for update using (user_id = auth.uid() or public.is_admin());

drop policy "items_delete_own_or_admin" on public.items;
create policy "items_delete_own_or_admin" on public.items
  for delete using (user_id = auth.uid() or public.is_admin());

drop policy "reports_select_admin" on public.reports;
create policy "reports_select_admin" on public.reports
  for select using (public.is_admin());

drop policy "reports_update_admin" on public.reports;
create policy "reports_update_admin" on public.reports
  for update using (public.is_admin());
