# DESIGN.md — UnLoved

Sumber kebenaran tunggal untuk semua keputusan visual **UnLoved**, platform jual-beli preloved/PMW mahasiswa Unsoed. Jangan berimprovisasi warna, radius, atau font di luar yang tercantum di sini.

> Ada salinan lama file ini di `stitch_ui_ux_design_implementation/` — itu arsip ekspor Google Stitch dan **tidak berlaku lagi**. File inilah yang dipakai.

Implementasi teknisnya ada di satu tempat: blok `@theme inline` dan `:root` di `src/app/globals.css` (Tailwind v4, tidak ada `tailwind.config`).

## 1. Visual Theme & Atmosphere

- **Mood**: hangat, ramah, dipercaya — transaksi antar mahasiswa yang komunitasnya saling kenal.
- **Arah desain**: bahasa visual Apple — spasi lega, radius besar, bayangan berlapis halus, hierarki tipografi tegas, gerak singkat dengan easing khas. Yang diadopsi adalah *struktur dan kualitas rasa*-nya, bukan palet abu Apple.
- **Identitas dipertahankan**: palet hangat pastel dan heading serif Fraunces tetap. UnLoved tidak boleh terasa seperti toko korporat.
- **Bukan**: tidak neon, tidak padat seperti Shopee/Tokopedia, tidak ramai promo.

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
| `background` | `#FFFBF8` | Latar halaman | — |
| `surface` | `#FFFFFF` | Latar card | — |
| `text-primary` | `#2D2A26` | Teks utama | 14.28:1 di surface |
| `text-secondary` | `#6B6560` | Teks sekunder | 5.74:1 di surface |
| `primary` | `#E8B4B8` | Latar tombol utama | — |
| `primary-hover` | `#DDA1A6` | Hover tombol | 6.61:1 dengan `on-primary` |
| `on-primary` | `#2D2A26` | Tinta di atas `primary` | 7.92:1 |
| `primary-dark` | `#9E5560` | **Warna teks** — harga, tautan | 5.35:1 di surface |
| `secondary` | `#B8D8C8` | Badge kategori | 9.31:1 dengan text-primary |
| `accent` | `#C9C4E8` | Dekorasi non-krusial | — |
| `success` | `#39724E` | Status tersedia, badge verifikasi | 5.69:1 di surface, 4.61:1 di tint sage |
| `warning` | `#A34527` | Error, status terjual, tombol hapus | 6.11:1 di surface; putih di atasnya 6.11:1 |
| `border` | `#E5DED8` | Garis, outline input | — |
| `whatsapp` | `#25D366` | Latar tombol WhatsApp | — |
| `whatsapp-ink` | `#0B1F14` | **Tinta di tombol WhatsApp** | 8.68:1 |

### Mode gelap

| Token | Hex | Kontras |
|---|---|---|
| `background` | `#14120F` | — |
| `surface` | `#1E1B17` | — |
| `surface-raised` | `#272320` | — |
| `text-primary` | `#F5F0EA` | 15.14:1 |
| `text-secondary` | `#A8A099` | 6.66:1 |
| `primary-dark` | `#E8B4B8` | 9.52:1 |
| `primary-hover` | `#F0C4C8` | — |
| `secondary` | `#2E4438` | — |
| `success` | `#8FCBA0` | 9.16:1 |
| `warning` | `#E8A490` | 8.29:1 |
| `border` | `#332E29` | — |

`primary`, `on-primary`, `whatsapp`, dan `whatsapp-ink` **tidak berubah** antar tema: latar rose dan hijau WhatsApp tetap terang di kedua mode, jadi tintanya harus tetap gelap.

### Aturan wajib

1. Warna pastel (`primary`, `secondary`, `accent`) hanya untuk **latar**, tidak pernah jadi warna teks. Untuk teks beraksen pakai `primary-dark`.
2. Elemen yang latarnya **tidak ikut membalik** antar tema wajib memakai tinta yang juga tidak membalik (`on-primary`, `whatsapp-ink`). Memakai `text-primary` di sana menghasilkan krem di atas rose terang — 1.59:1.
3. Tombol WhatsApp memakai hijau brand asli `#25D366` supaya instan dikenali; kontras dicapai lewat tinta gelap, bukan dengan mengubah hijaunya.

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

Tinta di atas tint aksen memakai `accent-ink`, yang ikut membalik bersama tint-nya: `#2D2A26` di mode terang, `#F5F0EA` di mode gelap. **Setiap tint aksen wajib punya varian gelap** — kalau satu warna dibiarkan terang sementara tintanya membalik jadi krem, hasilnya 1.59:1.

Color picker bebas **tidak diizinkan** — kontras tidak bisa dijamin.

## 4. Tipografi

- **Heading**: `Fraunces` (serif berkarakter), bobot 500/600/700.
- **Body**: `Plus Jakarta Sans`, bobot 400/500/600/700.

| Level | Ukuran | Font | Weight | Tracking |
|---|---|---|---|---|
| Display / H1 | 32px | Fraunces | 600-700 | -0.021em |
| H2 | 24px | Fraunces | 600 | normal |
| H3 | 20px | Fraunces | 500 | normal |
| Body | 16px | Plus Jakarta Sans | 400 | normal |
| Small | 14px | Plus Jakarta Sans | 400 | normal |
| Label | 12px | Plus Jakarta Sans | 500 | normal |

Tracking rapat hanya untuk ≥28px. Di ukuran kecil justru merusak keterbacaan.

## 5. Spacing, Radius, Elevasi, Gerak

- **Spacing** (kelipatan 4px): `4, 8, 12, 16, 24, 32, 48, 64`.
- **Radius**: `12px` tombol dan input (`--radius-btn`), `20px` card (`--radius-card`), `28px` sheet/modal (`--radius-sheet`), `999px` badge dan avatar.
- **Bayangan berlapis**, bukan satu blur datar:
  - `--shadow-soft`: `0 1px 2px` + `0 4px 12px` — keadaan diam
  - `--shadow-lift`: `0 2px 4px` + `0 12px 32px` — hover/terangkat
  - Di mode gelap opasitasnya dinaikkan karena bayangan hampir tak terlihat di latar gelap.
- **Gerak**: `--ease-standard: cubic-bezier(0.32, 0.72, 0, 1)`. Cepat 180ms, standar 260ms. Kartu terangkat `-translate-y-0.5` dengan gambar `scale(1.04)`.
- **`prefers-reduced-motion`** dihormati secara global di `globals.css`, dan hover transform dimatikan lewat varian `motion-reduce:`.

## 6. Liquid Glass

Material kaca translusen, kelas `.glass`. **Hanya untuk navigasi dan kontrol, tidak pernah untuk konten.**

```css
background: color-mix(in srgb, var(--surface) 72%, transparent);
backdrop-filter: blur(20px) saturate(180%);
```

Dua fallback wajib, keduanya menjadi `surface` solid:
- `@supports not (backdrop-filter: ...)` — peramban lama
- `@media (prefers-reduced-transparency: reduce)` — setelan aksesibilitas pengguna

## 7. Komponen Kunci

- **Card barang**: foto 4:5, radius 20px, `--shadow-soft` → `--shadow-lift` saat hover, nama barang H3 Fraunces, harga `primary-dark` bobot 600, badge kategori pill `secondary`, nama penjual + badge verifikasi.
- **Tombol utama**: `bg-primary`, tinta `on-primary`, hover `primary-hover`, radius `--radius-btn`, tinggi minimal 44px.
- **Tombol WhatsApp**: `bg-whatsapp` + `text-whatsapp-ink`.
- **Badge verifikasi**: tint `secondary/50` + teks `success` + ikon centang SVG.
- **Badge status**: tersedia → `success`; terjual → `border` netral; disembunyikan → `warning`.
- **Input**: border 1px `border`, radius `--radius-btn`, tinggi minimal 44px, `focus-visible` outline 2px `primary-dark`.
- **Empty state**: wajib dirancang — ikon, kalimat singkat, satu CTA. Tidak boleh grid kosong.
- **Loading state**: skeleton mengikuti bentuk konten (kelas `.skeleton`), bukan spinner.
- **Toggle tema**: ikon matahari/bulan di header, tersimpan di `localStorage`, diterapkan skrip inline di `<head>` sebelum paint supaya tidak ada kedipan.

## 8. Halaman Toko

Halaman publik penjual di `/toko/[slug]` — alamat yang bisa dibagikan, bukan UUID.

- Banner 3:1; bila kosong, gradien dari warna aksen pilihan
- Avatar bulat menimpa tepi bawah banner
- Nama toko (Fraunces besar, tracking rapat), badge verifikasi, bio, area COD, tautan Instagram
- Statistik ringan: barang aktif, terjual, bergabung sejak
- Tombol bagikan: `navigator.share()`, fallback salin tautan
- Open Graph lengkap supaya preview WhatsApp bagus

**Dashboard "Toko Saya"** (`/profil`) memakai tata letak bento. Angka uang **wajib** dilabeli estimasi: dihitung dari harga pasang barang terjual, sementara nego di WhatsApp tidak tercatat sistem. Jangan pernah menyebutnya saldo.

## 8b. Desktop (≥ 1024px)

Mobile tetap acuan; desktop menambah, tidak mengganti. Semua pola sentuh (BottomSheet, SwipeRow, tab bar) tetap ada di bawah `lg`.

- **Lebar**: `container-wide` (maks 1536px; padding 16/24/40/48px di base/md/lg/2xl) untuk header, footer, katalog, pencarian, toko. Halaman detail 1320px, form dan tabel penjual `max-w-6xl`.
- **Header ≥lg**: logo · nav (Katalog, Dicari, Tentang, garis bawah `primary-dark` pada halaman aktif) · pencarian lebar dengan petunjuk `/` · tema · Jual Barang · menu akun (avatar → Toko Saya, Listing Saya, toko publik, Pengaturan, Keluar). Tombol `/` memfokuskan pencarian, Esc melepas fokus.
- **Katalog**: sidebar filter sticky 264px yang langsung menerapkan pilihan (harga menunggu 600ms setelah berhenti mengetik); chip filter aktif bisa dihapus satu per satu. Di bawah `lg` tetap sheet dengan tombol Terapkan. Kolom grid: 3 / 4 / 5 pada lg / xl / 2xl dengan sidebar, satu lebih banyak tanpa sidebar.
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
