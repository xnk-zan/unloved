-- items.foto_url (single) -> items.foto_urls (1-3 photos, PRD FR-4.1)
alter table public.items add column foto_urls text[];

update public.items set foto_urls = array[foto_url] where foto_urls is null;

alter table public.items alter column foto_urls set not null;
alter table public.items add constraint items_foto_urls_count check (array_length(foto_urls, 1) between 1 and 3);

alter table public.items drop column foto_url;
