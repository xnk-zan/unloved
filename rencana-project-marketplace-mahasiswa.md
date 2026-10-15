# Rencana Project: UnLoved — Platform Jual-Beli Preloved/PMW Mahasiswa Unsoed

## 1. Ringkasan
**UnLoved** (Unsoed + Preloved) adalah website katalog barang preloved/PMW mahasiswa Unsoed. Website **hanya menyediakan platform pajangan**, tidak menangani transaksi — pembelian dilakukan langsung lewat WhatsApp ke penjual.

Prinsip desain: **simple, easy to use, minimalis & clean dengan nuansa warna pastel/soft** (cocok tema preloved), bisa diakses ratusan–ribuan mahasiswa. Login dibatasi hanya untuk civitas Unsoed (email `@mhs.unsoed.ac.id`).

## 2. Tech Stack (Final)
- **GitHub** — version control, penyimpanan kode (repo)
- **Vercel** — hosting/deploy frontend (Next.js), auto-deploy tiap ada push ke GitHub
- **Supabase** — database (Postgres), Auth (login email), dan Storage (foto barang)

## 3. Alur Pengguna

### Penjual (upload barang)
1. **Login/daftar** pakai email `@mhs.unsoed.ac.id` lewat Supabase Auth (magic link/OTP). Email di luar domain ini ditolak.
2. Setelah login, isi **form input barang langsung di website**: nama barang, kategori, harga, kondisi, deskripsi, foto, no. WA.
3. Foto diupload ke **Supabase Storage**, data barang tersimpan di tabel `items`, terhubung ke `user_id`.
4. Barang **langsung tayang otomatis** di katalog publik (tanpa approval manual).
5. Penjual punya halaman **"Listing Saya"**: lihat semua barang miliknya, edit, atau klik **"Tandai Terjual"** — barang otomatis hilang dari katalog publik.

### Pembeli (lihat & beli barang)
1. Buka website (tanpa perlu login) → lihat katalog barang (grid card: foto, nama, harga, kategori, kondisi).
2. Filter kategori (Fashion / Buku / Elektronik / Lainnya) dan search by nama barang.
3. Klik barang → lihat detail lengkap.
4. Klik tombol **"Chat via WhatsApp"** → buka WA ke nomor penjual dengan pesan otomatis berisi nama barang.

### Admin
1. Login sebagai admin (role khusus di tabel `users`/`profiles`).
2. Akses panel admin: lihat semua listing (termasuk yang terjual), hapus barang yang melanggar aturan/spam.

## 4. Daftar Halaman (Routes)
| Route | Akses | Deskripsi |
|---|---|---|
| `/` | Publik | Katalog barang (grid, filter kategori, search) |
| `/item/[id]` | Publik | Detail barang + tombol WhatsApp |
| `/login` | Publik | Login/signup via email kampus |
| `/jual` | Login | Form upload barang baru |
| `/listing-saya` | Login | Dashboard: daftar barang milik sendiri, edit/tandai terjual/hapus |
| `/admin` | Admin | Panel admin: statistik (listing aktif/terjual/laporan), semua listing, hapus barang bermasalah, daftar report |

Catatan: tombol/form "Laporkan Barang" muncul di halaman `/item/[id]` (tidak perlu route terpisah).

## 5. Skema Database (Supabase/Postgres)

### Tabel `profiles`
(melengkapi data `auth.users` bawaan Supabase)
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid (FK ke `auth.users.id`) | Primary key |
| `email` | text | Divalidasi domain `@mhs.unsoed.ac.id` |
| `nama` | text | Nama mahasiswa |
| `is_admin` | boolean, default `false` | Penanda role admin |
| `created_at` | timestamptz, default `now()` | |

### Tabel `items`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid, default `gen_random_uuid()` | Primary key |
| `user_id` | uuid (FK ke `profiles.id`) | Pemilik listing |
| `nama_barang` | text, not null | Maks. ±100 karakter |
| `kategori` | text, not null | Enum: `Fashion`, `Buku`, `Elektronik`, `Lainnya` |
| `harga` | integer, not null | Dalam Rupiah, harus > 0 |
| `kondisi` | text, not null | Enum: `Baru`, `Seperti Baru`, `Bekas Layak Pakai` |
| `deskripsi` | text | Maks. ±500 karakter |
| `foto_url` | text, not null | Link ke Supabase Storage |
| `wa` | text, not null | Divalidasi format nomor Indonesia |
| `status` | text, default `'tersedia'` | Enum: `tersedia`, `terjual` |
| `created_at` | timestamptz, default `now()` | |

**Index**: `kategori`, `status`, `user_id` (untuk mempercepat filter & query "listing saya").

### Tabel `reports`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid, default `gen_random_uuid()` | Primary key |
| `item_id` | uuid (FK ke `items.id`) | Barang yang dilaporkan |
| `reporter_id` | uuid (FK ke `profiles.id`), nullable | Pelapor (boleh anonim/tanpa login) |
| `alasan` | text, not null | Alasan laporan (misal: barang palsu, harga tidak wajar, konten tidak pantas) |
| `status` | text, default `'baru'` | Enum: `baru`, `ditinjau`, `selesai` |
| `created_at` | timestamptz, default `now()` | |

## 6. Validasi & Aturan Konten
- Foto: format JPG/PNG/WebP, maks. ukuran file ±2MB per foto, minimal 1 foto wajib diupload.
- Harga: harus angka positif, ditampilkan dalam format Rupiah (`Rp`).
- Nomor WA: divalidasi format nomor Indonesia (`08xx` atau `+62xx`) sebelum disimpan.
- Deskripsi: batas karakter untuk mencegah spam/konten panjang tidak wajar.
- Rate limiting sederhana: batasi jumlah listing baru per user per hari (misal maks. 10/hari) untuk mencegah spam.

## 7. Keamanan (Row Level Security)
- **Tabel `items`**:
  - `SELECT`: publik boleh baca baris dengan `status = 'tersedia'`; pemilik (`user_id` = auth uid) boleh baca semua baris miliknya termasuk yang `terjual`; admin boleh baca semua baris.
  - `INSERT`: hanya user yang login, `user_id` harus sama dengan `auth.uid()`.
  - `UPDATE`/`DELETE`: hanya pemilik listing (`user_id = auth.uid()`) atau admin.
- **Tabel `profiles`**: dibuat otomatis saat signup (trigger), validasi domain email `@mhs.unsoed.ac.id` dilakukan di level Auth (custom check di signup) — signup ditolak jika domain tidak cocok.
- **Storage bucket foto**: publik untuk `SELECT` (baca), upload (`INSERT`) hanya untuk user yang login.
- **Tabel `reports`**: siapa saja (login atau tidak) boleh `INSERT` laporan baru; hanya admin yang boleh `SELECT`/`UPDATE` (meninjau & mengubah status laporan).

## 8. Disclaimer & Kebijakan
- Website **hanya platform pajangan**, transaksi (pembayaran, pengiriman/serah-terima barang) sepenuhnya tanggung jawab pembeli & penjual masing-masing.
- Perlu halaman/pop-up singkat "Syarat & Ketentuan" yang menyatakan hal di atas, ditampilkan minimal sekali sebelum user pertama kali posting barang.
- Admin berhak menghapus listing yang dianggap melanggar (barang ilegal, penipuan yang dilaporkan, dsb).

## 9. Fitur Utama (MVP)
- [ ] Login/signup via email kampus (validasi domain `@mhs.unsoed.ac.id`)
- [ ] Form input barang (upload foto, validasi field)
- [ ] Halaman katalog publik: grid card, filter kategori, search
- [ ] Halaman detail barang
- [ ] Tombol WhatsApp dengan pesan otomatis
- [ ] Dashboard "Listing Saya": edit/tandai terjual/hapus
- [ ] Panel admin sederhana: statistik ringkas (jumlah listing aktif, terjual, laporan masuk), lihat semua listing, hapus barang bermasalah
- [ ] Fitur "Laporkan Barang" di halaman detail (buyer bisa lapor tanpa harus login) + panel admin untuk meninjau laporan
- [ ] Auto-hide barang terjual dari katalog publik
- [ ] Halaman/pop-up Syarat & Ketentuan

## 10. Estimasi Biaya (Free Tier, fase awal)
| Layanan | Free Tier | Cukup untuk |
|---|---|---|
| Vercel | Hosting gratis (hobby plan) | Traffic skala kampus, cukup untuk MVP |
| Supabase | DB 500MB, Storage 1GB, Auth users tanpa batas signifikan, bandwidth 2GB/bulan | Awal peluncuran; perlu dipantau kalau foto & user bertambah banyak |

Jika traffic/foto membengkak melebihi free tier, opsi: upgrade plan Supabase (berbayar, mulai ~$25/bulan) atau pindahkan storage foto ke Cloudflare R2 untuk menekan biaya.

## 11. Pertimbangan Skalabilitas & Performa
- Gunakan caching/ISR (Incremental Static Regeneration) di Next.js untuk halaman katalog agar tidak semua request langsung hit database saat diakses ribuan orang.
- Pagination pada halaman katalog (misal 20-30 barang per halaman) agar query tetap ringan.

## 12. Design System, Open Graph & Accessibility
Detail lengkap design system (palet warna dengan kode hex, tipografi, spacing, komponen kunci, daftar layar), Open Graph metadata untuk preview link WhatsApp, dan standar accessibility — semuanya didokumentasikan terpisah di **`DESIGN.md`**, format khusus yang dibaca oleh Google Stitch (dan juga Claude Code) sebagai sumber kebenaran tunggal untuk semua keputusan visual.

Ringkasan poin penting dari `DESIGN.md`:
- Netral lebih dulu ala marketplace (referensi Facebook Marketplace): latar abu dingin `#F7F7F8`, tinta `#18181B`, satu aksen deep rose `#B5485A`; radius 10/14/20px, bayangan berlapis, easing `cubic-bezier(.32,.72,0,1)`
- Font: `Geist` untuk heading dan body; hierarki lewat ukuran dan bobot
- Kartu barang foto 1:1, urutan harga → nama → fakultas · waktu → penjual
- Dark mode penuh, ikut setelan sistem dengan penimpaan manual lewat `data-theme`
- Header solid; material kaca (`.glass`) tersisa untuk tab bar dan kontrol mengambang, dengan fallback solid untuk `prefers-reduced-transparency`
- Tombol WhatsApp sengaja pakai warna asli brand (`#25D366`); kontras dicapai lewat tinta gelap, bukan dengan mengubah hijaunya
- Setiap halaman detail barang (`/item/[id]`) dan halaman toko (`/toko/[slug]`) wajib generate Open Graph metadata dinamis agar preview link di WhatsApp tampil bagus
- Kontras minimal WCAG AA (4.5:1) dan **wajib diukur, bukan dikira** — setiap pasangan warna tercatat rasionya di `DESIGN.md`

## 13. Testing Strategy
- **Manual testing** (prioritas untuk MVP, cukup untuk skala kampus):
  - Alur signup/login dengan email non-kampus (harus ditolak) dan email kampus (harus berhasil)
  - Alur upload barang lengkap (termasuk validasi field: harga invalid, foto kosong, WA format salah)
  - Alur tandai terjual → pastikan barang hilang dari katalog publik
  - Alur laporkan barang → pastikan masuk ke panel admin
  - Cek RLS: coba akses/edit data lewat akun lain (harus gagal), coba akses tanpa login (hanya bisa lihat barang `tersedia`)
  - Cek preview link WhatsApp menampilkan foto & nama barang dengan benar
- **Automated testing** (opsional, kalau ada waktu/kepakai library testing):
  - Unit test untuk fungsi validasi (format harga, nomor WA, dsb)
  - Test dasar untuk RLS policy (query dengan role berbeda)
- Testing dilakukan di environment Supabase terpisah (staging project) sebelum diterapkan ke production, kalau memungkinkan.

## 14. Monitoring & Error Tracking
- **Vercel Analytics** (built-in, gratis di hobby plan) — untuk memantau traffic dan performa halaman.
- **Vercel deployment logs** — untuk memantau error runtime setelah deploy.
- **Supabase Dashboard** — untuk memantau penggunaan database, storage, dan auth (mendekati limit free tier atau tidak).
- Opsional (kalau butuh lebih detail): tambahkan **Sentry** (free tier tersedia) untuk error tracking di sisi frontend, supaya error yang dialami user tercatat otomatis.

## 15. Backup & Recovery
- Supabase secara default menyimpan **Point-in-Time Recovery** terbatas di plan gratis (cek dokumentasi Supabase terbaru untuk durasi retensinya).
- Untuk keamanan tambahan, lakukan **export manual berkala** (misal mingguan) dari tabel `items`, `profiles`, `reports` lewat Supabase Dashboard atau `pg_dump`, terutama sebelum melakukan perubahan skema besar.
- Simpan salinan `.env` (kredensial Supabase, dll) di tempat aman (bukan di repo GitHub) — masukkan ke password manager atau vault, bukan dokumen biasa.

## 16. Analitik Dasar (Opsional, pasca-MVP)
- Metrik sederhana yang berguna untuk dipantau lewat panel admin atau Supabase query langsung:
  - Jumlah listing baru per minggu
  - Kategori barang paling banyak diminati (dilihat dari jumlah listing per kategori)
  - Rasio listing yang berakhir "terjual" vs tetap "tersedia"
- Tidak perlu tool analytics pihak ketiga yang kompleks di tahap awal — cukup query manual ke Supabase atau ditampilkan di panel admin.

## 17. Status Dokumen
Semua keputusan arsitektur, fitur, skema, keamanan, desain, dan branding sudah difinalisasi. Dokumen ini **siap dijadikan acuan untuk mulai development**.

## 18. Cara Kerja Sama dengan Claude
Ada dua level integrasi Claude untuk project ini:

1. **Connector MCP di chat (Supabase, Vercel, Cloudflare)** — memungkinkan Claude langsung mengelola/mengecek project (lihat status deployment, kelola database, dll) di dalam percakapan. Cocok untuk diskusi, cek status, atau perubahan kecil, tapi bukan alur development penuh.
2. **Claude Code** — aplikasi terpisah dari Anthropic dengan akses terminal penuh, dipakai untuk alur development end-to-end: menulis kode Next.js, `git push` ke GitHub, deploy ke Vercel, setup Supabase lewat CLI — semua bisa dijalankan otomatis oleh Claude menggunakan API token/CLI credentials yang tersimpan di environment tersebut.

**Rekomendasi**: gunakan Claude Code untuk proses build & deploy actual project ini, dan connector MCP (opsional) untuk cek status/kelola project sambil berdiskusi di chat biasa.

**Standar kualitas**: project ini punya dua file pendamping di root repo yang otomatis dibaca alat AI terkait:
- `CLAUDE.md` — dibaca Claude Code, berisi standar kode dan aturan kerja (menghindari "AI slop").
- `DESIGN.md` — dibaca Google Stitch (dan bisa juga Claude Code), berisi design tokens lengkap (warna, font, spacing, komponen, daftar layar) — lihat bagian 12.

## 19. Tahapan Pengembangan (usulan, untuk nanti — belum dieksekusi)
1. Setup project Supabase: tabel `profiles` & `items`, trigger validasi domain email, bucket Storage, RLS policy
2. Setup project Next.js + koneksi Supabase, konfigurasi design system (warna, font) di Tailwind config
3. Buat halaman login/signup (dengan validasi domain)
4. Buat form input barang (upload foto, validasi)
5. Buat halaman katalog publik (list, filter, search) + halaman detail (dengan Open Graph metadata dinamis)
6. Buat dashboard "Listing Saya"
7. Buat panel admin sederhana
8. Buat halaman Syarat & Ketentuan
9. Testing end-to-end (lihat bagian 15), termasuk uji aksesibilitas dasar
10. Setup monitoring dasar (lihat bagian 16)
11. Deploy ke Vercel
