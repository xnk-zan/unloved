# CLAUDE.md — Panduan Kerja untuk Claude Code di Project UnLoved

File ini dibaca otomatis oleh Claude Code di awal setiap sesi kerja. Isinya standar kualitas kode dan desain untuk project **UnLoved**, supaya hasilnya nggak terasa "AI slop" (generic, template-y, asal jadi).

Rujukan konteks project lengkap ada di `rencana-project-marketplace-mahasiswa.md` (arsitektur, skema database, fitur) — baca itu dulu sebelum mulai kerja.

## Prinsip Umum
- Jangan buru-buru "yang penting jalan". Tiap fitur harus terasa selesai dan dipikirkan, bukan tempelan.
- Kalau ragu antara solusi cepat vs solusi rapi, pilih rapi — kecuali user secara eksplisit minta cepat.
- Jangan tinggalkan boilerplate default (misal halaman "Welcome to Next.js", favicon default, teks placeholder Lorem Ipsum) di hasil akhir.

## Standar Desain/UI

**Hindari tampilan generic AI:**
- Jangan pakai kombinasi warna default Tailwind mentah-mentah (`bg-blue-500`, `bg-gray-100` di mana-mana) tanpa palet yang disengaja.
- Jangan semua layout "center everything dengan card putih rounded-lg shadow" — itu template paling umum dan langsung terasa generic.
- Jangan overuse ikon default (misal semua ikon dari satu library dipakai tanpa variasi ukuran/berat) tanpa mempertimbangkan hierarki visual.

**Arahan spesifik untuk UnLoved:**
- Palet warna, tipografi, spacing, dan komponen kunci sudah dirinci lengkap (kode hex, skala, font) di `rencana-project-marketplace-mahasiswa.md` bagian 12 "Design System" — **ikuti itu secara ketat**, jangan improvisasi warna/font sendiri.
- Open Graph metadata dinamis (untuk preview link WhatsApp) wajib diimplementasikan sesuai bagian 13 dokumen tersebut.
- Accessibility dasar (kontras warna, alt text, keyboard navigation, aria-label) wajib dipenuhi sesuai bagian 14 dokumen tersebut — bukan opsional.
- Rancang **empty state** secara sadar (misal: katalog kosong, hasil search kosong, "listing saya" kosong) — jangan dibiarkan blank atau default browser error.
- Rancang **loading & error state** untuk tiap halaman yang fetch data (skeleton screen, sesuai gaya di bagian 12.4), bukan halaman putih kosong.
- Mobile-first: mayoritas mahasiswa kemungkinan akses lewat HP — pastikan grid katalog, form, dan tombol WhatsApp nyaman disentuh di layar kecil (target sentuh minimal ±44x44px).

## Standar Kode

- Gunakan **TypeScript** dengan strict mode aktif.
- Struktur folder konsisten dan jelas (pisahkan components, lib/utils, types, hooks).
- Nama komponen, fungsi, dan variabel deskriptif — hindari nama generic seperti `data`, `item2`, `temp`.
- Jangan tinggalkan `console.log`, kode yang di-comment-out, atau TODO tanpa konteks di kode final.
- Validasi input (form barang, nomor WA, dll) dilakukan di sisi client **dan** ditegakkan ulang lewat constraint/RLS di Supabase — jangan andalkan validasi client saja.
- Environment variable (Supabase URL/key, dll) tidak boleh di-hardcode; gunakan `.env.local` dan pastikan masuk `.gitignore`.
- Setiap fetch/mutation ke Supabase harus punya penanganan error yang jelas (ditampilkan ke user, bukan cuma di console).
- Komentar kode ditulis hanya untuk menjelaskan **kenapa**, bukan menarasikan ulang **apa** yang sudah jelas dari kode itu sendiri.
- Konsisten pakai satu formatter/linter (Prettier + ESLint) — jalankan sebelum menganggap suatu fitur selesai.

## Checklist Sebelum Menganggap Fitur "Selesai"
- [ ] Tidak ada placeholder/teks dummy tersisa
- [ ] Loading state & error state sudah ada, bukan halaman kosong
- [ ] Responsive di layar HP (bukan cuma dicek di desktop)
- [ ] Tidak ada `console.log`/kode mati tersisa
- [ ] RLS Supabase sudah diuji (coba akses sebagai user lain / tanpa login, pastikan tidak bisa akses yang bukan haknya)
- [ ] Sesuai dengan design system (warna, font, spacing) di bagian 12 MD, bukan default library mentah
- [ ] Open Graph metadata sudah benar (cek preview saat link di-share ke WhatsApp)
- [ ] Kontras warna teks-latar sudah dicek, alt text foto ada, elemen bisa dioperasikan via keyboard
