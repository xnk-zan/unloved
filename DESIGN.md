# DESIGN.md — UnLoved

Sumber kebenaran tunggal untuk semua keputusan visual **UnLoved**, platform jual-beli preloved/PMW mahasiswa Unsoed. Jangan berimprovisasi warna, radius, atau font di luar yang tercantum di sini.

> Ada salinan lama file ini di `stitch_ui_ux_design_implementation/` — itu arsip ekspor Google Stitch dan **tidak berlaku lagi**. File inilah yang dipakai.

Implementasi teknisnya ada di satu tempat: blok `@theme inline` dan `:root` di `src/app/globals.css` (Tailwind v4, tidak ada `tailwind.config`).

## 1. Visual Theme & Atmosphere

- **Mood**: rapi, dipercaya, profesional — marketplace sungguhan, tapi tetap terasa milik komunitas mahasiswa.
- **Arah desain**: netral lebih dulu. Latar dan permukaan abu dingin/putih, tinta hampir hitam, **satu** aksen deep rose untuk aksi, harga, dan status aktif. Hierarki dibangun lewat ukuran dan bobot, bukan warna. Referensi tata letak: Facebook Marketplace.
- **Identitas**: rose UnLoved tetap jadi aksen, dan maskot berang-berang muncul di empty state, CTA, dan header seksi — bukan di setiap elemen.
- **Bukan**: tidak neon, tidak padat seperti Shopee/Tokopedia, tidak ramai promo, tidak ada banner iklan.

## 2. Arsitektur Token

Utility membaca token lewat `var()`, jadi satu penukaran di `:root` mengecat ulang kedua tema.

```
--color-*   (dibaca Tailwind)  →  var(--nama-mentah)  →  nilai per tema
```

**Nama variabel mentah tidak boleh memakai namespace milik Tailwind v4** — `--text-*` (ukuran font), `--shadow-*`, `--font-*`, `--radius-*`, `--color-*`. Karena itu tinta memakai `--ink`/`--ink-muted` dan bayangan memakai `--shade-a/b/c`, bukan `--text-primary`/`--shadow-a`.

Dark mode ditulis dua kali dengan isi identik: `@media (prefers-color-scheme: dark)` yang di-scope `:root:not([data-theme="light"])` sebagai bawaan, dan `:root[data-theme="dark"]` untuk penimpaan manual.

## 3. Palet & Rasio Kontras

Setiap pasangan di bawah **sudah diukur**, bukan dikira. Minimum WCAG AA 4.5:1 untuk teks normal.

### Mode terang

| Token | Hex | Peran | Kontras |
|---|---|---|---|
| `background` | `#F7F7F8` | Latar halaman | — |
| `surface` | `#FFFFFF` | Latar card, header | — |
| `text-primary` | `#18181B` | Teks utama | 16.55:1 di background |
| `text-secondary` | `#6B6B73` | Teks sekunder | 4.93:1 di background, 5.28:1 di surface, 4.81:1 di secondary |
| `primary` | `#B5485A` | Latar tombol utama | — |
| `primary-hover` | `#9E3B4C` | Hover tombol | 6.6:1 dengan `on-primary` |
| `on-primary` | `#FFFFFF` | Tinta di atas `primary` | 5.2:1 |
| `primary-dark` | `#A33F51` | **Warna teks** — harga, tautan, chip aktif | 6.2:1 di surface, 5.79:1 di background, 5.2:1 di `accent` |
| `secondary` | `#F4F4F5` | Tint netral: latar foto, pill, chip | 16.12:1 dengan text-primary |
| `accent` | `#F8E7EA` | Tint rose: latar chip/kategori aktif | — |
| `success` | `#2F6B46` | Status tersedia, badge verifikasi | 6.34:1 di surface, 5.77:1 di secondary |
| `warning` | `#A34527` | Error, tombol hapus | 6.11:1 di surface; putih di atasnya 6.11:1 |
| `border` | `#E4E4E7` | Garis, outline input | — |
| `whatsapp` | `#25D366` | Latar tombol WhatsApp | — |
| `whatsapp-ink` | `#0B1F14` | **Tinta di tombol WhatsApp** | 8.68:1 |

`primary-dark` sengaja satu langkah lebih gelap dari `primary`: di atas tint `accent`, `#B5485A` hanya 4.36:1.

### Mode gelap

| Token | Hex | Kontras |
|---|---|---|
| `background` | `#0F0F11` | — |
| `surface` | `#18181B` | — |
| `surface-raised` | `#1F1F23` | — |
| `text-primary` | `#FAFAFA` | 18.34:1 di background |
| `text-secondary` | `#A1A1AA` | 7.47:1 di background, 5.81:1 di secondary |
| `primary` | `#F08A9B` | — |
| `on-primary` | `#18181B` | 7.44:1 |
| `primary-dark` | `#F08A9B` | 7.44:1 di surface, 6.28:1 di `accent` |
| `secondary` | `#27272A` | — |
| `accent` | `#3A1F25` | — |
| `success` | `#8FCBA0` | 7.96:1 di secondary |
| `warning` | `#E8A490` | 8.56:1 di surface |
| `border` | `#27272A` | — |

`primary` **ikut membalik**: deep rose dengan tinta putih di mode terang, rose terang dengan tinta hampir hitam di mode gelap. Karena itu tombol utama selalu `bg-primary text-on-primary`, tidak pernah `text-text-primary`. `whatsapp` dan `whatsapp-ink` tidak berubah antar tema.

### Aturan wajib

1. Tint (`secondary`, `accent`) hanya untuk **latar**. Teks beraksen pakai `primary-dark`.
2. Elemen di atas `primary` wajib memakai `on-primary`.
3. Tombol WhatsApp memakai hijau brand asli `#25D366`; kontras dicapai lewat tinta gelap, bukan dengan mengubah hijaunya.
4. Satu aksen. Jangan menambah warna aksi kedua; status pakai `success`/`warning`.

### Warna aksen toko

Enam pilihan terkurasi untuk halaman toko. Semuanya sudah lolos di kedua mode (tinta di atas tint, dan teks aksen di atas surface).

| Nama | Terang | Gelap |
|---|---|---|
| `rose` | `#E8B4B8` | `#4A2E31` |
| `sage` | `#B8D8C8` | `#2E4438` |
| `lavender` | `#C9C4E8` | `#3A3552` |
| `amber` | `#EFD3A3` | `#4A3A1E` |
| `sky` | `#AFD0E8` | `#22394A` |
| `clay` | `#E2BFA8` | `#46332A` |

Tinta di atas tint aksen memakai `accent-ink`, yang ikut membalik bersama tint-nya: `#18181B` di mode terang, `#FAFAFA` di mode gelap. **Setiap tint aksen wajib punya varian gelap** — kalau satu warna dibiarkan terang sementara tintanya membalik jadi krem, hasilnya 1.59:1.

Warna kustom penjual (hex bebas) mendapat tinta dari `readableInk()` di `src/lib/contrast.ts`, yang menjamin ≥4.5:1.

## 4. Tipografi

Satu keluarga: **Geist** (variable, via `next/font/google`). `--font-heading` dan `--font-body` sama-sama menunjuk ke Geist; token heading dipertahankan supaya heading bisa dibedakan lagi tanpa menyentuh puluhan file. Heading (h1–h4, `.font-heading`) berbobot 600 secara bawaan di base layer.

| Level | Ukuran | Weight | Tracking |
|---|---|---|---|
| H1 halaman | 28px (`text-2xl md:text-[28px]`) | 600 | -0.02em |
| Judul seksi | 20px | 600 | -0.01em |
| H3 | 18px | 600 | -0.01em |
| Body | 16px | 400 | normal |
| Harga di kartu | 16px | 700, `tabular-nums` | normal |
| Nama barang di kartu | 14px | 400 | normal |
| Meta / label | 12px | 400–500 | normal |

Hierarki kartu: **harga → nama → meta**. Harga paling tebal, nama netral, meta abu.

## 5. Spacing, Radius, Elevasi, Gerak

- **Spacing** (kelipatan 4px): `4, 8, 12, 16, 24, 32, 48, 64`.
- **Radius**: `10px` tombol dan input (`--radius-btn`), `14px` card (`--radius-card`), `20px` sheet/modal (`--radius-sheet`), `999px` badge dan avatar.
- **Bayangan berlapis**, bukan satu blur datar:
  - `--shadow-soft`: `0 1px 2px` + `0 4px 12px` — keadaan diam
  - `--shadow-lift`: `0 2px 4px` + `0 12px 32px` — hover/terangkat
  - Di mode gelap opasitasnya dinaikkan karena bayangan hampir tak terlihat di latar gelap.
- **Gerak**: `--ease-standard: cubic-bezier(0.32, 0.72, 0, 1)`. Cepat 180ms, standar 260ms. Kartu terangkat `-translate-y-0.5` dengan gambar `scale(1.04)`.
- **`prefers-reduced-motion`** dihormati secara global di `globals.css`, dan hover transform dimatikan lewat varian `motion-reduce:`.

## 6. Liquid Glass

Material kaca translusen, kelas `.glass`. **Hanya untuk navigasi dan kontrol, tidak pernah untuk konten.** Header sekarang solid (`bg-surface` + border bawah) supaya terasa seperti aplikasi toko; kaca tersisa di tab bar bawah dan kontrol mengambang.

```css
background: color-mix(in srgb, var(--surface) 72%, transparent);
backdrop-filter: blur(20px) saturate(180%);
```

Dua fallback wajib, keduanya menjadi `surface` solid:
- `@supports not (backdrop-filter: ...)` — peramban lama
- `@media (prefers-reduced-transparency: reduce)` — setelan aksesibilitas pengguna

## 7. Komponen Kunci

- **Card barang**: foto **1:1** di atas latar `secondary` (foto penjual datang dengan rasio apa saja; satu bentuk membuat grid rapi), radius 14px, `--shadow-soft` → `--shadow-lift` saat hover. Isi berurutan: harga (16px/700 `primary-dark`), nama barang (14px, 2 baris), meta `fakultas · waktu · 👁 N` (fallback kabupaten; jumlah dilihat disembunyikan bila 0), lalu nama penjual + badge verifikasi + "Terjual N" (disembunyikan bila 0). Overlay foto: status toko / Terjual kiri atas, tombol simpan (hati, target 44px, `aria-pressed`) kanan atas, "⋯" di bawahnya (pointer), kondisi kiri bawah. Tanpa pill kategori. Ikon pada teks memakai SVG, bukan emoji.
- **Tombol utama**: `bg-primary`, tinta `on-primary`, hover `primary-hover`, radius `--radius-btn`, tinggi minimal 44px.
- **Tombol WhatsApp**: `bg-whatsapp` + `text-whatsapp-ink`.
- **Badge verifikasi**: tint `secondary/50` + teks `success` + ikon centang SVG.
- **Chip filter aktif**: latar `accent`, border dan teks `primary-dark`.
- **Badge status**: tersedia → `success`; terjual → `border` netral; disembunyikan → `warning`.
- **Input**: border 1px `border`, radius `--radius-btn`, tinggi minimal 44px, `focus-visible` outline 2px `primary-dark`.
- **Empty state**: wajib dirancang — ikon, kalimat singkat, satu CTA. Tidak boleh grid kosong.
- **Loading state**: skeleton mengikuti bentuk konten (kelas `.skeleton`), bukan spinner.
- **Toggle tema**: ikon matahari/bulan di header, tersimpan di `localStorage`, diterapkan skrip inline di `<head>` sebelum paint supaya tidak ada kedipan.

## 8. Halaman Toko

Halaman publik penjual di `/toko/[slug]` — alamat yang bisa dibagikan, bukan UUID.

- Banner 3:1; bila kosong, gradien dari warna aksen pilihan
- Avatar bulat menimpa tepi bawah banner
- Nama toko (besar, tracking rapat), badge verifikasi, bio, area COD, tautan Instagram
- Statistik ringan: barang aktif, terjual, bergabung sejak
- Tombol bagikan: `navigator.share()`, fallback salin tautan
- Open Graph lengkap supaya preview WhatsApp bagus

**Dashboard "Toko Saya"** (`/profil`) memakai tata letak bento. Angka uang **wajib** dilabeli estimasi: dihitung dari harga pasang barang terjual, sementara nego di WhatsApp tidak tercatat sistem. Jangan pernah menyebutnya saldo.

## 8b. Desktop (≥ 1024px)

Mobile tetap acuan; desktop menambah, tidak mengganti. Semua pola sentuh (BottomSheet, SwipeRow, tab bar) tetap ada di bawah `lg`.

- **Lebar**: `container-wide` (maks 1536px; padding 16/24/40/48px di base/md/lg/2xl) untuk header, footer, katalog, pencarian, toko. Halaman detail 1320px, form dan tabel penjual `max-w-6xl`.
- **Header ≥lg**: bar solid 64px · logo · nav (Katalog, Dicari, Tentang, garis bawah `primary-dark` pada halaman aktif — **disembunyikan di `/`**, karena rail sudah membawanya) · pencarian lebar dengan petunjuk `/` · tema · Jual Barang · menu akun. Tombol `/` memfokuskan pencarian, Esc melepas fokus.
- **Katalog `/` (rail kiri, 248px, sticky, scroll sendiri)**, berurutan: navigasi (Jelajahi semua + total, Disimpan + jumlah, Barang dicari, Jual barang) → daftar Kategori (ikon SVG dalam lingkaran `secondary` + label + jumlah; aktif = latar `accent`, teks `primary-dark`) → Filter (kondisi sebagai chip, harga min/maks dengan jeda 600ms, fakultas/lokasi/tag dilipat `<details>`, terbuka bila ada pilihan) → kartu CTA maskot "Holding Package" ke `/jual`. Di bawah `lg` tetap sheet filter + tab kategori.
- **Rak beranda** (hanya saat tanpa filter/pencarian dan urutan Terbaru), berurutan: Terakhir dilihat (riwayat browser ini, `localStorage`) → Paling dilihat (hanya barang dengan ≥1 kunjungan) → Ada yang lagi nyari (permintaan `kind='cari'` terbuka) → satu rak per kategori → Baru terjual → judul "Baru masuk" + grid tak berujung. Setiap rak maksimal 8 kartu, judul 20px/600 + "Lihat semua", tombol panah ‹ › (nonaktif di ujung), scroll-snap native. Rak disembunyikan **hanya** bila kosong; barang boleh muncul di lebih dari satu rak. Maskot kecil (40px, dekoratif) di "Baru terjual" dan "Baru masuk"; rak kategori memakai ikon kategori.
- **Saat difilter**: judul jadi nama kategori / "Hasil untuk “q”" + jumlah, chip filter aktif, urutan, grid. Kolom grid: 3 / 4 / 5 pada lg / xl / 2xl.
- **Grid pendek** (< 12 barang, sudah habis): ditutup tile "Punya barang serupa?" bergaris putus-putus dengan maskot box.
- **Empty state katalog**: maskot "Search Bar" + satu kalimat + "Atur ulang filter" (bila difilter) dan "Jual Barang". **Error state**: maskot + pesan + tombol "Coba lagi" (`router.refresh()`).
- **Tanpa banner promo** dan tanpa hero tamu; pengenalan UnLoved ada di `/landingpage`.
- **Kartu barang**: tombol "⋯" muncul saat hover/fokus (hanya perangkat `hover: hover`); klik-kanan mouse memakai menu bawaan browser, bottom sheet hanya untuk sentuhan.
- **Dropdown menu** (`DropdownMenu`): pola menu-button WAI-ARIA, panah/Home/End/Esc, fokus kembali ke pemicu. Radius 12px, `shadow-lift`.
- **Detail barang**: kolom info sticky, breadcrumb, baris "Barang lain dari penjual", galeri dengan panah, ← →, dan lightbox `<dialog>`.
- **Penjual**: Listing Saya jadi tabel (aksi muncul saat hover/fokus baris); form jual dua kolom dengan preview kartu sticky, kondisi berupa segmented control, foto bisa di-drag.
- **Auth**: dua kolom dengan panel maskot di kiri.
- **Gerak**: transisi halaman hanya fade opasitas 260ms (`template.tsx`); sengaja tanpa transform agar bar `fixed` tidak terpengaruh.

## 9. Accessibility

- Kontras teks minimal **4.5:1** (3:1 untuk ≥24px atau ≥18.66px bold). Ukur, jangan kira — empat kegagalan pernah lolos ke produksi justru karena tidak pernah dihitung.
- Semua foto barang butuh `alt` dari nama barang.
- `focus-visible` terlihat jelas di setiap elemen interaktif, tidak pernah dihapus.
- Tombol khusus ikon wajib punya `aria-label`.
- Target sentuh minimal 44×44px.
- Ikon memakai SVG, bukan emoji.
- Hormati `prefers-reduced-motion` dan `prefers-reduced-transparency`.

## 10. Nada Bahasa

Bahasa Indonesia santai tapi sopan, sesuai gaya bicara mahasiswa — bukan bahasa korporat.

Contoh tombol: "Jual Barang", "Chat via WhatsApp", "Tandai Terjual", "Bagikan Toko".
Contoh empty state: "Belum ada barang di kategori ini, coba lihat kategori lain yuk!"
