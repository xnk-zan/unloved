alter table public.profiles
  add column wa text check (wa ~ '^(\+62|62|0)8[0-9]{7,11}$'),
  add column email_verified_at timestamptz,
  add column is_suspended boolean not null default false;

update public.profiles p
  set email_verified_at = u.email_confirmed_at
  from auth.users u
  where u.id = p.id;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if new.email !~* '^[A-Za-z0-9._%+-]+@mhs\.unsoed\.ac\.id$' then
    raise exception 'Signup ditolak: hanya email kampus @mhs.unsoed.ac.id yang diizinkan';
  end if;

  insert into public.profiles (id, email, nama, email_verified_at)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'nama', split_part(new.email, '@', 1)),
    new.email_confirmed_at
  );

  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create or replace function public.handle_user_confirmed()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  update public.profiles set email_verified_at = new.email_confirmed_at where id = new.id;
  return new;
end;
$$;
revoke execute on function public.handle_user_confirmed() from public, anon, authenticated;

create trigger on_auth_user_confirmed
  after update of email_confirmed_at on auth.users
  for each row execute function public.handle_user_confirmed();

-- profiles readable by everyone so seller names and badges render in the catalog;
-- column grants below are what keep email private and is_admin unwritable
drop policy "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_public" on public.profiles
  for select using (true);

revoke select, update on public.profiles from anon, authenticated;
grant select (id, nama, email_verified_at, is_suspended, created_at) on public.profiles to anon;
grant select (id, nama, email_verified_at, is_suspended, is_admin, created_at) on public.profiles to authenticated;
grant update (nama, wa) on public.profiles to authenticated;

create or replace function private.can_post()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and email_verified_at is not null and not is_suspended
  );
$$;
revoke execute on function private.can_post() from public;
grant execute on function private.can_post() to anon, authenticated;

drop policy "items_insert_own" on public.items;
create policy "items_insert_own" on public.items
  for insert with check (user_id = auth.uid() and private.can_post());

drop policy "items_update_own_or_admin" on public.items;
create policy "items_update_own_or_admin" on public.items
  for update using ((user_id = auth.uid() and private.can_post()) or private.is_admin());

alter table public.items
  drop constraint items_status_check,
  add constraint items_status_check check (status in ('tersedia', 'terjual', 'disembunyikan'));

-- admin writes to profiles go through this gate because the column grants above
-- deny is_admin/is_suspended to every non-superuser role, admins included
create or replace function public.admin_set_user_flag(target_id uuid, flag text, value boolean)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  if not private.is_admin() then
    raise exception 'Akses ditolak';
  end if;
  if target_id = auth.uid() then
    raise exception 'Tidak bisa mengubah status akun sendiri';
  end if;

  if flag = 'is_admin' then
    update public.profiles set is_admin = value where id = target_id;
  elsif flag = 'is_suspended' then
    update public.profiles set is_suspended = value where id = target_id;
  else
    raise exception 'Flag tidak dikenal: %', flag;
  end if;
end;
$$;
revoke execute on function public.admin_set_user_flag(uuid, text, boolean) from public, anon;
grant execute on function public.admin_set_user_flag(uuid, text, boolean) to authenticated;
