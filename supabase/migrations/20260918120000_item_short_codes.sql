-- Item links are UUIDs, too long to paste into WhatsApp. short_code gives
-- every item a short random address (unloved.cloud/u/<code>) instead.
alter table public.items
  add column short_code text unique check (short_code ~ '^[a-z2-9]{6}$');

-- Random rather than name-derived (unlike profiles.slug): item names vary
-- wildly in length, so deriving from the name wouldn't stay short.
-- Ambiguous characters (0/o, 1/l/i) are excluded from the alphabet outright.
create or replace function private.random_item_code()
returns text
language plpgsql
set search_path = public
as $$
declare
  alphabet text := '23456789abcdefghjkmnpqrstuvwxyz';
  candidate text;
  n int := 0;
begin
  loop
    candidate := (
      select string_agg(substr(alphabet, (floor(random() * length(alphabet)) + 1)::int, 1), '')
      from generate_series(1, 6)
    );
    exit when not exists (select 1 from public.items where short_code = candidate);
    n := n + 1;
    if n > 50 then
      -- 32^6 codes exist; 50 collisions in a row means something is wrong,
      -- not that we're out of codes.
      raise exception 'random_item_code: too many collisions';
    end if;
  end loop;
  return candidate;
end;
$$;
revoke execute on function private.random_item_code() from public, anon, authenticated;

create or replace function public.set_item_short_code()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if new.short_code is null then
    new.short_code := private.random_item_code();
  end if;
  return new;
end;
$$;
revoke execute on function public.set_item_short_code() from public, anon, authenticated;

create trigger items_set_short_code
  before insert on public.items
  for each row execute function public.set_item_short_code();

-- One UPDATE per row, not a single set-based UPDATE: a single statement
-- shares one snapshot, so random_item_code()'s collision check wouldn't see
-- codes assigned to other rows earlier in the same statement.
do $$
declare
  row_id uuid;
begin
  for row_id in select id from public.items where short_code is null loop
    update public.items set short_code = private.random_item_code() where id = row_id;
  end loop;
end;
$$;

alter table public.items alter column short_code set not null;
