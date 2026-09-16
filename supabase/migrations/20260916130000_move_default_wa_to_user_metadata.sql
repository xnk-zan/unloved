-- the default WhatsApp number is only ever read by its owner, and a column-level
-- SELECT grant cannot be limited per-row, so it lives in auth user metadata instead
alter table public.profiles drop column wa;
