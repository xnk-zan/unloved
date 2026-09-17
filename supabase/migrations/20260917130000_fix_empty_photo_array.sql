-- array_length('{}', 1) is NULL, not 0, and a CHECK passes when its expression
-- is NULL — only FALSE fails. So `array_length(foto_urls, 1) between 1 and 3`
-- has always accepted an empty array, ever since items_multi_photo added it.
--
-- No row ever hit it, because the form uploads at least one photo before it
-- inserts. That is exactly the point: the constraint is the second line of
-- defence, and this one was never actually holding anything up.
alter table public.items
  drop constraint items_foto_urls_count,
  add constraint items_foto_urls_count check (
    case
      when kind = 'cari' then coalesce(array_length(foto_urls, 1), 0) <= 3
      else coalesce(array_length(foto_urls, 1), 0) between 1 and 3
    end
  );
