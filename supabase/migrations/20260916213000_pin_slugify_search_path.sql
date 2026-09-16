-- A mutable search_path lets a caller's role shadow the functions this one
-- resolves, so pin it like every other function here.
create or replace function private.slugify(source text)
returns text
language sql
immutable
set search_path = public
as $$
  select trim(both '-' from regexp_replace(lower(coalesce(source, '')), '[^a-z0-9]+', '-', 'g'));
$$;
