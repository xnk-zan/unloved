-- The app never sees a transaction: deals happen in WhatsApp. A sale is the
-- seller's own record of one, and it is what gives a buyer the right to review.
create table public.sales (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null unique references public.items(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  buyer_id uuid references public.profiles(id) on delete set null,
  final_price integer check (final_price > 0),
  sold_at timestamptz not null default now()
);
create index sales_buyer_id_idx on public.sales(buyer_id);
create index sales_seller_id_idx on public.sales(seller_id);

alter table public.sales enable row level security;

-- Who bought what is between the two of them, so this is not public.
create policy "sales_select_party" on public.sales
  for select using (seller_id = auth.uid() or buyer_id = auth.uid() or private.is_admin());
create policy "sales_insert_seller" on public.sales
  for insert with check (
    seller_id = auth.uid()
    and exists (select 1 from public.items i where i.id = item_id and i.user_id = auth.uid())
  );
create policy "sales_update_seller" on public.sales
  for update using (seller_id = auth.uid());
create policy "sales_delete_seller" on public.sales
  for delete using (seller_id = auth.uid());

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null unique references public.sales(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  body text check (char_length(body) <= 500),
  seller_reply text check (char_length(seller_reply) <= 500),
  created_at timestamptz not null default now()
);
create index reviews_seller_id_idx on public.reviews(seller_id);

alter table public.reviews enable row level security;

create policy "reviews_select_public" on public.reviews
  for select using (true);

-- The only route to writing a review is being named as the buyer on a sale the
-- seller recorded, so praise and revenge both need the other party's agreement.
create policy "reviews_insert_buyer" on public.reviews
  for insert with check (
    buyer_id = auth.uid()
    and exists (
      select 1 from public.sales s
      where s.id = sale_id and s.buyer_id = auth.uid() and s.seller_id = reviews.seller_id
    )
  );
create policy "reviews_update_seller" on public.reviews
  for update using (seller_id = auth.uid());
create policy "reviews_delete_own_or_admin" on public.reviews
  for delete using (buyer_id = auth.uid() or private.is_admin());

-- A seller may add context, never edit the verdict.
revoke update on public.reviews from anon, authenticated;
grant update (seller_reply) on public.reviews to authenticated;

-- Reports already feed the admin queue; let them point at a review too.
alter table public.reports
  alter column item_id drop not null,
  add column review_id uuid references public.reviews(id) on delete cascade,
  add constraint reports_target_present check (item_id is not null or review_id is not null);
