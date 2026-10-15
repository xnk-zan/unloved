-- profiles exposes columns to the API one by one, so the new public counter
-- needs its own SELECT grant. It stays out of the UPDATE grants on purpose.
grant select (sold_count) on public.profiles to anon, authenticated;
