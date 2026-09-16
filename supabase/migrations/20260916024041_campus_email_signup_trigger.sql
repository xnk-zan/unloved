create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if new.email !~* '^[A-Za-z0-9._%+-]+@mhs\.unsoed\.ac\.id$' then
    raise exception 'Signup ditolak: hanya email kampus @mhs.unsoed.ac.id yang diizinkan';
  end if;

  insert into public.profiles (id, email, nama)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'nama', split_part(new.email, '@', 1)));

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
