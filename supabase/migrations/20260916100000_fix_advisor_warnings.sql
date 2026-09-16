-- reports_insert_anyone: prevent spoofing reporter_id to another user
drop policy "reports_insert_anyone" on public.reports;
create policy "reports_insert_anyone" on public.reports
  for insert with check (reporter_id is null or reporter_id = auth.uid());

-- public_bucket_allows_listing: bucket is public, object URLs work without a
-- SELECT policy; the broad policy only enabled listing/enumeration, which we don't need
drop policy "item_photos_public_read" on storage.objects;

-- anon/authenticated_security_definer_function_executable: is_admin() only
-- needs to run inside RLS policies (same role, no PostgREST exposure needed),
-- so move it out of the public/exposed schema instead of granting RPC access
create schema if not exists private;

create or replace function private.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;
revoke execute on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

drop policy "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (auth.uid() = id or private.is_admin());

drop policy "items_select_public_or_owner_or_admin" on public.items;
create policy "items_select_public_or_owner_or_admin" on public.items
  for select using (status = 'tersedia' or user_id = auth.uid() or private.is_admin());

drop policy "items_update_own_or_admin" on public.items;
create policy "items_update_own_or_admin" on public.items
  for update using (user_id = auth.uid() or private.is_admin());

drop policy "items_delete_own_or_admin" on public.items;
create policy "items_delete_own_or_admin" on public.items
  for delete using (user_id = auth.uid() or private.is_admin());

drop policy "reports_select_admin" on public.reports;
create policy "reports_select_admin" on public.reports
  for select using (private.is_admin());

drop policy "reports_update_admin" on public.reports;
create policy "reports_update_admin" on public.reports
  for update using (private.is_admin());

drop function public.is_admin();
