-- A "want to buy" post is a listing pointing the other way, so it lives in
-- items rather than a table of its own. That inherits the RLS policies, the
-- report queue, the owner dashboard and the WhatsApp handoff already built
-- here — a parallel table would have to grow its own copy of each.
alter table public.items
  add column kind text not null default 'jual' check (kind in ('jual', 'cari')),
  add column deadline date;

-- A seller must show what they are selling; a buyer cannot photograph something
-- they do not own yet. The rule therefore depends on the direction of the post.
alter table public.items
  drop constraint items_foto_urls_count,
  add constraint items_foto_urls_count check (
    case
      when kind = 'cari' then coalesce(array_length(foto_urls, 1), 0) <= 3
      else array_length(foto_urls, 1) between 1 and 3
    end
  );

-- The catalogue filters on kind before anything else, so it leads the index.
create index items_kind_status_idx on public.items (kind, status);
