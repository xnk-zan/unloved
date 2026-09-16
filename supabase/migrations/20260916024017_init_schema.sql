-- profiles: extends auth.users
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  nama text not null,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- items: preloved/PMW listings
create table public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  nama_barang text not null check (char_length(nama_barang) <= 100),
  kategori text not null check (kategori in ('Fashion','Buku','Elektronik','Karya PMW','Lainnya')),
  harga integer not null check (harga > 0),
  kondisi text not null check (kondisi in ('Baru','Seperti Baru','Bekas Layak Pakai')),
  deskripsi text check (char_length(deskripsi) <= 500),
  foto_url text not null,
  wa text not null check (wa ~ '^(\+62|62|0)8[0-9]{7,11}$'),
  status text not null default 'tersedia' check (status in ('tersedia','terjual')),
  created_at timestamptz not null default now()
);
create index items_kategori_idx on public.items(kategori);
create index items_status_idx on public.items(status);
create index items_user_id_idx on public.items(user_id);

-- reports: abuse/report queue
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  reporter_id uuid references public.profiles(id) on delete set null,
  alasan text not null,
  status text not null default 'baru' check (status in ('baru','ditinjau','selesai')),
  created_at timestamptz not null default now()
);
create index reports_item_id_idx on public.reports(item_id);
create index reports_status_idx on public.reports(status);
