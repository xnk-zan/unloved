# DESIGN.md — UnLoved

Design system untuk **UnLoved**, platform jual-beli preloved/PMW mahasiswa Unsoed. File ini dibaca oleh Google Stitch (dan bisa juga oleh Claude Code) sebagai sumber kebenaran tunggal untuk semua keputusan visual — jangan berimprovisasi warna/font di luar yang tercantum di sini.

## 1. Visual Theme & Atmosphere
- **Mood**: hangat, ramah, dipercaya — cocok untuk transaksi antar mahasiswa yang saling kenal komunitasnya.
- **Densitas**: renggang (generous whitespace), bukan padat seperti marketplace besar (Shopee/Tokopedia).
- **Filosofi desain**: minimalis & clean, dengan aksen warna pastel/soft yang mengingatkan pada tema "preloved" (barang kedua yang masih layak dan bernilai) — bukan tampilan e-commerce yang ramai dan penuh promo.
- **Bukan**: tidak neon/vibrant, tidak dark-mode-first, tidak dense-data seperti dashboard admin.

## 2. Color Palette & Roles
| Nama Semantik | Hex | Peran |
|---|---|---|
| `background` | `#FFFBF8` | Latar utama halaman (off-white hangat) |
| `surface` | `#FFFFFF` | Latar card/komponen di atas background |
| `primary` | `#E8B4B8` | Aksen utama — tombol utama, highlight, link aktif (dusty rose) |
| `primary-dark` | `#C98D92` | Hover/pressed state elemen primary |
| `secondary` | `#B8D8C8` | Aksen sekunder — badge kategori (sage mint) |
| `accent` | `#C9C4E8` | Aksen tersier — dekorasi, elemen non-krusial (lavender) |
| `success` | `#7FB88F` | Status "Tersedia", notifikasi sukses |
| `warning` / `danger` | `#D98C7A` | Status "Terjual", tombol hapus, alert laporan |
| `text-primary` | `#2D2A26` | Teks utama (charcoal hangat, bukan hitam pekat) |
| `text-secondary` | `#6B6560` | Teks sekunder/caption |
| `border` | `#E5DED8` | Garis pembatas, outline input |
| `whatsapp` | `#25D366` | Khusus tombol "Chat via WhatsApp" — warna asli brand WA, sengaja dikecualikan dari palet pastel supaya tetap instan dikenali |

**Aturan penting**: warna pastel (`primary`, `secondary`, `accent`) dipakai sebagai warna latar elemen/aksen, **bukan** sebagai warna teks langsung di atas `background`/`surface` — supaya kontras tetap terjaga (lihat bagian 6).

## 3. Typography
- **Heading font**: `Fraunces` (serif berkarakter) — dipakai untuk judul halaman & nama barang.
- **Body font**: `Plus Jakarta Sans` (sans-serif modern) — dipakai untuk body text, form, tombol, label.

| Level | Ukuran | Font | Weight |
|---|---|---|---|
| H1 | 32px / 2rem | Fraunces | 600 |
| H2 | 24px / 1.5rem | Fraunces | 600 |
| H3 | 20px / 1.25rem | Fraunces | 500 |
| Body | 16px / 1rem | Plus Jakarta Sans | 400 |
| Small/caption | 14px / 0.875rem | Plus Jakarta Sans | 400 |
| Label kecil (badge/tag) | 12px / 0.75rem | Plus Jakarta Sans | 500 |

## 4. Spacing, Radius & Elevation
- **Skala spacing** (kelipatan 4px): `4, 8, 12, 16, 24, 32, 48, 64px` — semua padding/margin/gap harus memakai nilai dari skala ini.
- **Border radius**: `8px` (tombol, input), `12px` (card), `999px` (badge/avatar, full round).
- **Shadow**: lembut, `0 2px 8px rgba(45,42,38,0.06)` — hindari shadow tebal/gelap.

## 5. Komponen Kunci
- **Card barang** (dipakai di halaman katalog `/`): foto rasio 1:1 atau 4:5, nama barang (H3, Fraunces), harga (Body, weight 600, warna `primary-dark`), badge kategori (pill kecil, warna `secondary`), radius `12px`, shadow lembut.
- **Tombol utama** (misal "Jual Barang", "Simpan"): latar `primary`, teks `text-primary`, radius `8px`, hover ke `primary-dark`.
- **Tombol WhatsApp**: latar `whatsapp` (`#25D366`), ikon WhatsApp + teks "Chat via WhatsApp", radius `8px`.
- **Badge kategori**: latar `secondary`, teks `text-primary`, radius penuh (`999px`), ukuran label kecil.
- **Badge status**: "Tersedia" → latar `success` transparan + teks `success`; "Terjual" → latar `warning` transparan + teks `warning`.
- **Empty state**: ilustrasi sederhana bergaya line-art lembut + teks singkat (Plus Jakarta Sans, `text-secondary`) + tombol CTA.
- **Loading state**: skeleton screen (blok abu-abu/`border` berdenyut mengikuti bentuk card), bukan spinner polos.
- **Input & form**: border `1px solid border`, radius `8px`, focus state dengan outline warna `primary`.

## 6. Accessibility
- Kontras teks-ke-latar minimal rasio **4.5:1** (WCAG AA) — selalu gunakan `text-primary`/`text-secondary` untuk teks, jangan warna pastel aksen sebagai warna teks.
- Semua foto barang butuh `alt` text otomatis dari nama barang.
- Elemen interaktif (tombol, link, form) harus punya `focus state` yang terlihat jelas (outline, bukan dihilangkan).
- Tombol berbasis ikon saja (tanpa teks) wajib punya label aksesibel yang menjelaskan fungsinya.
- Target sentuh minimal ±44x44px (prioritas mobile, karena mayoritas akses lewat HP).

## 7. Daftar Layar (untuk digenerate Stitch)
| Layar | Elemen utama |
|---|---|
| Katalog (`/`) | Grid card barang, filter kategori (pill/tab), search bar di atas |
| Detail Barang (`/item/[id]`) | Galeri foto, nama, harga, kondisi, deskripsi, tombol WhatsApp, tombol "Laporkan Barang" (teks kecil, subtle) |
| Login (`/login`) | Form input email, tombol kirim magic link, catatan "khusus email @mhs.unsoed.ac.id" |
| Jual Barang (`/jual`) | Form multi-field: upload foto, nama, kategori (dropdown/pill), harga, kondisi, deskripsi, no. WA |
| Listing Saya (`/listing-saya`) | List card barang milik sendiri + status + tombol edit/tandai terjual/hapus |
| Panel Admin (`/admin`) | Ringkasan statistik (3 angka: aktif/terjual/laporan), tabel semua listing, tabel laporan masuk |

## 8. Nada Bahasa (Copy/Microcopy)
- Bahasa Indonesia santai tapi sopan, sesuai gaya bicara mahasiswa — bukan bahasa korporat kaku.
- Contoh tombol: "Jual Barang", "Chat via WhatsApp", "Tandai Terjual", "Laporkan Barang".
- Contoh empty state: "Belum ada barang di kategori ini, coba lihat kategori lain yuk!"
