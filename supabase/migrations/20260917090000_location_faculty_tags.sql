-- Unsoed's students are spread across Barlingmascakeb and beyond, so a
-- marketplace that assumes everyone is in Purwokerto sends buyers on trips they
-- would not have agreed to. Location lives on the seller, not the listing: a
-- student sells from where they live, and asking per item is friction that buys
-- nothing.
--
-- Closed lists rather than free text, because the point of these columns is to
-- be filter facets. Free text gives "purwokerto", "Purwokerto Utara" and "pwt"
-- as three separate options.
alter table public.profiles
  add column kabupaten text check (
    kabupaten in (
      'Banyumas', 'Purbalingga', 'Banjarnegara', 'Cilacap', 'Kebumen',
      'Purworejo', 'Wonosobo', 'Brebes', 'Tegal', 'Pemalang', 'Lainnya'
    )
  ),
  add column kecamatan text check (char_length(kecamatan) <= 60),
  add column fakultas text check (
    fakultas in (
      'FEB', 'FH', 'FISIP', 'FKIP', 'FT', 'FMIPA', 'Faperta', 'Fapet',
      'FPIK', 'FIB', 'FK', 'FIKes', 'Biologi', 'Pascasarjana'
    )
  ),
  add column jurusan text check (char_length(jurusan) <= 60);

-- Every new profile column is invisible to clients until it is granted.
grant select (kabupaten, kecamatan, fakultas, jurusan) on public.profiles to anon, authenticated;
grant update (kabupaten, kecamatan, fakultas, jurusan) on public.profiles to authenticated;

-- Tags sit on the item, unlike location, because they describe the thing rather
-- than the person. A closed list keeps them useful for discovery: free tags
-- become a long tail of synonyms nobody ever searches for.
--
-- An array column with a GIN index rather than a tags table: there is no tag
-- metadata to store, and a join table would be three objects doing the work of
-- one column.
alter table public.items
  add column tags text[] check (
    tags is null
    or (
      array_length(tags, 1) between 1 and 5
      and tags <@ array[
        'Baju', 'Celana', 'Jaket', 'Sepatu', 'Tas', 'Hijab', 'Aksesori',
        'HP', 'Laptop', 'Charger', 'Kabel', 'Aksesori Elektronik',
        'Buku Kuliah', 'Modul', 'Alat Tulis', 'Alat Praktikum', 'Jas Lab',
        'Perlengkapan Kuliah', 'Kalkulator',
        'Peralatan Kos', 'Furnitur', 'Peralatan Dapur', 'Dekorasi',
        'Hobi', 'Olahraga', 'Kendaraan', 'Makanan', 'Jasa'
      ]
    )
  );

create index items_tags_idx on public.items using gin (tags);
