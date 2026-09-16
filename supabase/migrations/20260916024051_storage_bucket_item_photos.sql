insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('item-photos', 'item-photos', true, 2097152, array['image/jpeg','image/png','image/webp']);

create policy "item_photos_public_read" on storage.objects
  for select using (bucket_id = 'item-photos');
create policy "item_photos_auth_insert" on storage.objects
  for insert with check (bucket_id = 'item-photos' and auth.uid() is not null);
create policy "item_photos_owner_delete" on storage.objects
  for delete using (bucket_id = 'item-photos' and auth.uid() = owner);
