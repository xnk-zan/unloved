# Product Requirement Document (PRD) & Project Brief
## UnLoved — Platform Marketplace Preloved & Karya PMW Civitas Akademika Universitas Jenderal Soedirman (Unsoed)

---

### Executive Summary & Metadata
| Atribut | Keterangan |
| :--- | :--- |
| **Nama Produk** | **UnLoved** (*Unsoed Preloved*) |
| **Tagline** | *"Siklus Baik Antar-Angkatan: Dari Mahasiswa, Oleh Mahasiswa, Untuk Civitas Unsoed"* |
| **Target Launch** | MVP (Minimum Viable Product) |
| **Target Pengguna** | Civitas Akademika Unsoed (Mahasiswa S1/D3/Pascasarjana, Dosen, Tendik) |
| **Prinsip Utama** | *Katalog Pajangan Bebas Biaya Admin (Zero-Fee Showcase)*, transaksi langsung via WhatsApp & COD Kampus |
| **Domain Resmi** | Khusus akun `@mhs.unsoed.ac.id` / SSO Google Kampus |

---

## 1. Latar Belakang & Problem Statement

### 1.1 Masalah di Lapangan
1. **Limbah Konsumtif & Barang Menganggur**: Setiap akhir semester atau masa kelulusan (wisuda), ribuan mahasiswa meninggalkan Purwokerto dengan meninggalkan barang layak pakai (buku diktat, kalkulator saintifik, jas lab, jaket himpunan/vintage, peralatan kos) yang berakhir menjadi sampah atau dijual sangat murah ke pengepul.
2. **Biaya Peralatan Kuliah Tinggi**: Mahasiswa baru seringkali kesulitan membeli perlengkapan kuliah teknik, kedokteran, pertanian, atau buku rujukan berharga ratusan ribu Rupiah dalam kondisi baru.
3. **Keterbatasan Grup WhatsApp/Twitter/Telegram Menfess**:
   - Postingan cepat tenggelam oleh obrolan lain (*spamming*).
   - Tidak ada katalog terstruktur, filter kategori, maupun pencarian terindeks.
   - Sering disusupi penipu luar kampus (calo kos/akun palsu tanpa identitas resmi).
4. **Marketplace Konvensional Terlalu Ribet**: Marketplace nasional (Shopee/Tokopedia) memungut biaya admin seller yang cukup besar (6-10%), mewajibkan jasa ekspedisi reguler, dan pencairan saldo lambat, padahal sesama mahasiswa Unsoed berada di radius kampus yang sama (Grendeng, Karangkobar, Margono, Blater).

### 1.2 Solusi UnLoved
Platform web responsive (desktop & mobile) yang berfungsi sebagai **katalog pajangan bersama (curated board)** khusus civitas Unsoed.
- **Login terverifikasi** via email kampus `@mhs.unsoed.ac.id`.
- **Tanpa perantara pembayaran**: Menghubungkan langsung pembeli ke nomor WhatsApp penjual.
- **Budaya COD (Cash On Delivery) Titik Aman Kampus**: Rekomendasi titik temu publik di fakultas masing-masing.

---

## 2. Tujuan Produk & Key Success Metrics (OKRs)

### 2.1 Tujuan (Goals)
1. Memfasilitasi sirkulasi ekonomi sirkular ramah lingkungan di lingkungan kampus Unsoed.
2. Mengurangi beban finansial mahasiswa dalam memperoleh perlengkapan kuliah primer dan sekunder.
3. Memberikan wadah promosi legal dan gratis bagi produk program wirausaha mahasiswa (**PMW Unsoed**).

### 2.2 Key Performance Indicators (KPIs)
- **Aktivasi Pengguna**: ≥ 1.000 mahasiswa terverifikasi dalam 3 bulan pertama pasca peluncuran.
- **Likuiditas Listing**: ≥ 300 barang aktif terpasang di katalog tiap bulannya.
- **Tingkat Transaksi Sukses**: ≥ 40% listing ditandai "Terjual" dalam 14 hari sejak diunggah.
- **Zero Platform Fraud**: 0 laporan penipuan transaksi lolos berkat validasi email kampus & edukasi SOP COD.

---

## 3. User Personas & Journey

### Persona A: Bayu (Penjual - Mahasiswa Tingkat Akhir FT Blater '20)
- **Profil**: Sedang menyelesaikan skripsi, ingin mengosongkan kosan sebelum kembali ke kampung halaman.
- **Pain Points**: Malas repot urus ongkir dan potongan biaya admin di e-commerce.
- **Goals**: Memasang kalkulator Casio, buku Mekanika Teknik, dan mouse wireless dalam 2 menit, lalu deal dengan adik tingkat lewat COD di lab/kantin.

### Persona B: Nadia (Pembeli - Mahasiswi Baru FEB Grendeng '24)
- **Profil**: Mahasiswa rantau dengan anggaran saku terbatas, membutuhkan buku teks Akuntansi Pengantar dan totebag kuliah.
- **Pain Points**: Takut tertipu akun anonim menfess kampus.
- **Goals**: Mencari buku kuliah dengan filter harga terjangkau dan memastikan penjualnya adalah kakak tingkat asli Unsoed.

### Persona C: Tim PMW FISIP (Wirausaha Kreatif Mahasiswa)
- **Profil**: Kelompok penerima hibah PMW memproduksi merchandise ramah lingkungan (totebag kanvas, sabun organik).
- **Goals**: Memamerkan produk inovasi karya mahasiswa ke seluruh fakultas secara gratis.

---

## 4. Cakupan Fitur & Kebutuhan Fungsional (FR)

### 4.1 Modul 1: Autentikasi & Verifikasi Civitas Kampus
- **FR-1.1**: Autentikasi menggunakan Supabase Auth (Magic Link / OTP / Google OAuth).
- **FR-1.2 Whitelist Domain Kampus**: Sistem secara ketat menolak pendaftaran/login yang menggunakan email selain akhiran `@mhs.unsoed.ac.id` (atau whitelist admin/dosen khusus).
- **FR-1.3 Akses Tamu (Guest Mode)**: Pengunjung tanpa login **bisa** melihat katalog publik, detail produk, serta mencari barang, namun **wajib login** saat hendak memposting listing atau mengakses dashboard seller.

### 4.2 Modul 2: Katalog Publik & Eksplorasi (`/`)
- **FR-2.1 Grid Produk Responsif**: Layout 2 kolom (mobile) & multi-kolom (desktop) dengan visual card rapi.
- **FR-2.2 Filter Kategori**: Filter instan untuk `Fashion`, `Buku & Diktat`, `Elektronik`, `Karya PMW`, dan `Lainnya`.
- **FR-2.3 Live Search & Sorting**: Pencarian berdasarkan nama/kata kunci dan pengurutan (*Terbaru*, *Harga Terendah*, *Harga Tertinggi*).
- **FR-2.4 Lokasi Kampus & Titik COD**: Label penanda fakultas/wilayah (*Grendeng, Karangkobar, Blater, Margono, Sumampir*).

### 4.3 Modul 3: Halaman Detail Barang (`/item/[id]`)
- **FR-3.1 Multi-Photo Gallery**: Tampilan slider gambar detail produk dengan badge kondisi (*Baru*, *Seperti Baru*, *Bekas Layak Pakai*).
- **FR-3.2 Profil Penjual Terverifikasi**: Nama, jurusan/fakultas, angkatan, serta rating respon.
- **FR-3.3 Tombol WhatsApp Interaktif**: Tombol CTA hijau resmi (`#25D366`) yang otomatis memicu deep link WhatsApp API dengan draft template pesan otomatis:
  > *"Halo kak [Nama Penjual], saya mahasiswa Unsoed tertarik dengan barang preloved '[Nama Barang]' seharga Rp [Harga] yang dipasang di UnLoved. Apakah masih tersedia untuk COD di sekitar kampus?"*
- **FR-3.4 Dynamic Open Graph Metadata**: Pratinjau tautan otomatis ketika link dibagikan di grup WhatsApp/Telegram lengkap dengan foto barang dan harga.
- **FR-3.5 Tombol Laporan Pelanggaran (Report)**: Form modal pelaporan cepat bagi siapa saja (termasuk anonim) untuk melaporkan barang palsu, indikasi calo, barang ilegal, atau konten tidak pantas.

### 4.4 Modul 4: Formulir Jual Barang Preloved (`/jual`)
- **FR-4.1 Upload Media**: Unggah 1 hingga 3 foto (format WebP/JPG/PNG, kompresi otomatis client-side maks. 2MB).
- **FR-4.2 Form Isian Terstruktur**:
  - Nama barang (maks. 100 karakter).
  - Pilihan kategori (Pills selector).
  - Pilihan radio kondisi barang dengan penjelasan standar kualitas.
  - Input nominal harga (Rupiah).
  - Nomor WhatsApp aktif (auto-prefix `+62`).
  - Deskripsi & preferensi titik janjian COD kampus (misal: Gazebo FEB, Perpusda, GSG).
- **FR-4.3 Live Preview Real-time**: Komponen preview langsung di desktop & mobile yang memperlihatkan kartu katalog sebelum diterbitkan.
- **FR-4.4 Instant Publishing**: Listing otomatis tayang seketika setelah submit tanpa approval manual yang menunda penjualan.

### 4.5 Modul 5: Dashboard Penjual "Listing Saya" (`/listing-saya`)
- **FR-5.1 Ringkasan Metrik**: Total barang terpasang, barang aktif dipajang, dan barang yang sudah laku terjual.
- **FR-5.2 Aksi "Tandai Terjual" (Mark as Sold)**: Satu kali klik untuk mengubah status barang menjadi `terjual`. Barang secara instan ditarik dari katalog publik agar nomor WA penjual tidak terus dihubungi.
- **FR-5.3 Edit & Hapus**: Opsi mengedit harga/deskripsi atau menghapus listing secara permanen.
- **FR-5.4 Indikator Dampak Lingkungan**: Widget edukatif ramah lingkungan (*"Kamu telah menghemat estimasi ~2.4 kg jejak karbon limbah Purwokerto"*).

### 4.6 Modul 6: Panel Kontrol Admin Moderasi (`/admin`)
- **FR-6.1 Dashboard Metrik Operasional**: Metrik listing aktif, total deal terjual, dan antrian tiket laporan baru.
- **FR-6.2 Antrian Moderasi Laporan**: Meninjau laporan mahasiswa masuk, alasan pelaporan, data pelapor & terlapor.
- **FR-6.3 Eksekusi Tindakan Cepat**: Tombol *Take Down* barang bermasalah, hapus listing, atau suspend hak posting akun mahasiswa bermasalah.
- **FR-6.4 Audit Log Pengurus**: Catatan riwayat aksi moderasi admin untuk transparansi kepengurusan.

---

## 5. Arsitektur Teknis & Tech Stack

```
[ Frontend: Next.js 14 (App Router) ]
         |
         +--> UI/UX: Tailwind CSS + Google Stitch Design Tokens (DESIGN.md)
         |
         +--> Hosting & CDN: Vercel (Auto Deploy from GitHub CI/CD)
         |
         +--> Backend & Services: Supabase (PaaS)
                 |-- PostgreSQL (Database & Row Level Security)
                 |-- Supabase Auth (Email OTP / Kampus Domain Restriction)
                 |-- Supabase Storage (Foto Produk CDN Bucket)
```

| Layer | Teknologi | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js 14 / React | Server-Side Rendering (SSR) & ISR untuk kecepatan load katalog & dynamic Open Graph WhatsApp |
| **Styling & Design System** | Tailwind CSS + Google Stitch System | Sesuai tokens pada `DESIGN.md` (Fraunces + Plus Jakarta Sans + Pastel Warm Palette) |
| **Database & Auth** | Supabase (PostgreSQL) | Managed, gratis untuk tahap MVP, dukungan kuat Row Level Security (RLS) |
| **Media Storage** | Supabase Storage Bucket | Dukungan public CDN URL untuk foto barang kompresi web |
| **Hosting Platform** | Vercel (Hobby Tier) | Zero-config deployment terhubung GitHub, caching global, performa tinggi |

---

## 6. Desain Database & Skema RLS (Row Level Security)

### 6.1 Entity Relationship Summary
1. **`profiles`**: Menyimpan ekstensi identitas mahasiswa dari `auth.users` (NIM, Fakultas, Nama, Status Admin).
2. **`items`**: Menyimpan master data barang preloved/PMW yang dipajang.
3. **`reports`**: Menyimpan laporan aduan barang atau seller nakal.

### 6.2 Aturan Keamanan RLS
- `items` **SELECT**: Terbuka untuk umum (publik) hanya jika `status = 'tersedia'`. Pemilik barang dapat melihat semua status miliknya. Admin dapat membaca seluruh baris.
- `items` **INSERT**: Wajib login dengan email valid `@mhs.unsoed.ac.id`, `user_id` otomatis terkunci ke `auth.uid()`.
- `items` **UPDATE / DELETE**: Hanya diizinkan bagi pemilik asli barang (`auth.uid() = user_id`) atau user dengan flag `is_admin = true`.
- `reports` **INSERT**: Publik (bisa dilakukan tanpa login untuk mempermudah pelaporan insiden).

---

## 7. Desain Sistem & Panduan Visual (Design Tokens)
*Merujuk pada konsensus resmi `DESIGN.md` yang telah direalisasikan ke antarmuka canvas:*

- **Nuansa (Mood)**: Hangat, ramah, bersahabat, minimalis, dan bersih (*campus community feel*).
- **Background Utama**: `#FFFBF8` (off-white hangat).
- **Aksen Warna Primer**: `#E8B4B8` (dusty rose) & `#C98D92` (kontras teks/hover).
- **Aksen Sekunder**: `#B8D8C8` (sage mint untuk badge kategori), `#7FB88F` (status tersedia), `#D98C7A` (peringatan/terjual).
- **Tombol WhatsApp**: Menggunakan `#25D366` standar brand WhatsApp agar instan dikenali oleh mahasiswa.
- **Tipografi**:
  - Heading & Nama Produk: **Fraunces** (Serif elegan & hangat).
  - Teks Isi, Form, & Tombol: **Plus Jakarta Sans** (Sans-serif modern, bersih, & mudah dibaca).
- **Standar Aksesibilitas**: Teks sekunder memakai kontras charcoal `#2D2A26` / `#1F2937` dengan rasio kontras WCAG AA (≥ 4.5:1) dan batas garis (border) tegas pada setiap kartu.

---

## 8. Milestone & Roadmap Pengembangan

```
Fase 1: Desain & Arsitektur UI/UX (Selesai di Canvas Stitch)
  ├── Katalog Utama (Desktop & Mobile)
  ├── Detail Barang + WhatsApp Flow (Desktop & Mobile)
  ├── Form Jual + Live Preview (Desktop & Mobile)
  ├── Dashboard Listing Saya (Desktop & Mobile)
  └── Panel Admin Moderasi Kampus

Fase 2: Setup Database & Backend (Minggu 1)
  ├── Inisialisasi Supabase Project
  ├── Skema Tabel (profiles, items, reports) & RLS Policies
  ├── Konfigurasi Storage Bucket foto barang
  └── Setup Trigger validasi domain email @mhs.unsoed.ac.id

Fase 3: Implementasi Frontend Next.js (Minggu 2 - 3)
  ├── Integrasi Tailwind CSS & Font Token (Fraunces + Plus Jakarta Sans)
  ├── Integrasi Supabase Auth (Login/OTP)
  ├── Katalog, Filter Kategori, & Search ISR
  ├── Form Upload dengan image resizing
  └── Dynamic OG Image untuk WhatsApp Share

Fase 4: Testing, Pilot Launch & Publikasi (Minggu 4)
  ├── Uji coba closed-beta pada 50 mahasiswa perwakilan fakultas
  ├── Sosialisasi di media sosial kampus & Menfess Unsoed
  └── Peluncuran Publik MVP
```

---

## 9. Penilaian Risiko & Mitigasi (Risk & Mitigation)

| Potensi Risiko | Tingkat Dampak | Solusi & Strategi Mitigasi |
| :--- | :--- | :--- |
| **Transaksi fiktif / Tipu-tipu COD** | Tinggi | Validasi login email kampus resmi `@mhs.unsoed.ac.id`. Tampilkan panduan SOP COD aman di titik ramai kampus (Kantin, Perpusda, Gazebo). |
| **Spamming iklan barang komersial/calo** | Sedang | Sistem pelaporan 1-klik dari mahasiswa di tiap produk + panel moderasi admin untuk menghapus listing bermasalah seketika. |
| **Penjual lupa menandai barang yang laku** | Sedang | Tombol "Tandai Terjual" diletakkan mencolok di Dashboard. Template pesan WA otomatis mengingatkan penjual untuk klik *Tandai Terjual*. |
| **Kuota Free Tier Supabase/Vercel habis** | Rendah | Kompresi foto produk di sisi browser sebelum dikirim ke bucket storage; utilisasi Next.js Incremental Static Regeneration (ISR). |

---

*Dokumen ini siap digunakan sebagai acuan teknis tim engineering, kolaborasi via GitHub/Claude Code, serta panduan pengujian QA.*
