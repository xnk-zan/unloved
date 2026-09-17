-- A sold listing is the shop's track record, so it stays readable after the
-- sale instead of vanishing from everyone but its owner. 'disembunyikan' stays
-- private: that status exists precisely to take a listing out of public view.
--
-- This also exposes items.wa on sold rows. Accepted deliberately by the product
-- owner: the number is this product's entire contact mechanism and is already
-- public on every active listing. The genuinely new case is a seller whose
-- listings have all sold, whose number stays readable until they delete them.
drop policy "items_select_public_or_owner_or_admin" on public.items;

create policy "items_select_public_or_owner_or_admin" on public.items
  for select using (
    status in ('tersedia', 'terjual')
    or user_id = auth.uid()
    or private.is_admin()
  );
