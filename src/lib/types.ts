export type Kategori = "Fashion" | "Buku" | "Elektronik" | "Karya PMW" | "Lainnya";
export type Kondisi = "Baru" | "Seperti Baru" | "Bekas Layak Pakai";
export type ItemStatus = "tersedia" | "terjual" | "disembunyikan";

/** A listing points one of two ways: something offered, or something wanted. */
export type ItemKind = "jual" | "cari";

import type { OpeningHours } from "@/lib/shop-hours";
import { isValidHex, readableInk } from "@/lib/contrast";

export type Accent = "rose" | "sage" | "lavender" | "amber" | "sky" | "clay";

export type SectionKey = "pengumuman" | "unggulan" | "etalase";

export const DEFAULT_SECTION_ORDER: SectionKey[] = ["pengumuman", "unggulan", "etalase"];

export const SECTION_LABEL: Record<SectionKey, string> = {
  pengumuman: "Pengumuman",
  unggulan: "Barang Unggulan",
  etalase: "Etalase",
};

export type Sale = {
  id: string;
  item_id: string;
  seller_id: string;
  buyer_id: string | null;
  final_price: number | null;
  sold_at: string;
};

export type Review = {
  id: string;
  sale_id: string;
  seller_id: string;
  buyer_id: string;
  rating: number;
  body: string | null;
  seller_reply: string | null;
  created_at: string;
  profiles?: Pick<Profile, "nama" | "shop_name"> | null;
};

export type ShopSection = {
  id: string;
  user_id: string;
  nama: string;
  position: number;
};

// email is not selectable by anon/authenticated — read it from the auth session instead
export type Profile = {
  id: string;
  nama: string;
  slug: string;
  shop_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  banner_url: string | null;
  accent: Accent;
  accent_hex: string | null;
  about: string | null;
  wa_template: string | null;
  payment_methods: PaymentMethod[] | null;
  shopee_url: string | null;
  tokopedia_url: string | null;
  tiktok_username: string | null;
  linktree_url: string | null;
  instagram: string | null;
  cod_area: string | null;
  announcement: string | null;
  section_order: SectionKey[] | null;
  has_physical_shop: boolean;
  maps_url: string | null;
  shop_address: string | null;
  opening_hours: OpeningHours | null;
  vacation_until: string | null;
  kabupaten: Kabupaten | null;
  kecamatan: string | null;
  fakultas: Fakultas | null;
  jurusan: string | null;
  email_verified_at: string | null;
  is_suspended: boolean;
  /** Listings marked terjual, kept current by a trigger; never client-writable. */
  sold_count?: number;
  is_admin: boolean;
  created_at: string;
};

export const ACCENT_LIST: { id: Accent; label: string }[] = [
  { id: "rose", label: "Dusty Rose" },
  { id: "sage", label: "Sage Mint" },
  { id: "lavender", label: "Lavender" },
  { id: "amber", label: "Amber" },
  { id: "sky", label: "Sky" },
  { id: "clay", label: "Clay" },
];

export const PAYMENT_METHODS = [
  { id: "cod", label: "COD" },
  { id: "transfer", label: "Transfer Bank" },
  { id: "qris", label: "QRIS" },
  { id: "ewallet", label: "E-Wallet" },
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number]["id"];

/**
 * A custom hex does not flip between light and dark the way the preset tokens
 * do, so its ink must be derived from the colour itself, not from the theme.
 */
export function accentSurface(accent: Accent, accentHex: string | null | undefined) {
  if (accentHex && isValidHex(accentHex)) {
    return {
      className: "",
      style: { backgroundColor: accentHex, color: readableInk(accentHex) },
    };
  }
  return { className: `${ACCENT_BG[accent]} text-accent-ink`, style: undefined };
}

export const ACCENT_BG: Record<Accent, string> = {
  rose: "bg-accent-rose",
  sage: "bg-accent-sage",
  lavender: "bg-accent-lavender",
  amber: "bg-accent-amber",
  sky: "bg-accent-sky",
  clay: "bg-accent-clay",
};

export type Item = {
  id: string;
  short_code: string;
  user_id: string;
  nama_barang: string;
  kategori: Kategori;
  harga: number;
  kondisi: Kondisi;
  deskripsi: string | null;
  foto_urls: string[];
  wa: string;
  status: ItemStatus;
  kind: ItemKind;
  deadline: string | null;
  tags: string[] | null;
  section_id: string | null;
  featured_rank: number | null;
  created_at: string;
  /** Unique visitors per day, counted by record_item_view(). */
  view_count?: number;
  profiles?:
    | (Pick<Profile, "id" | "nama" | "email_verified_at"> &
        Partial<
          Pick<
            Profile,
            | "slug"
            | "shop_name"
            | "wa_template"
            | "vacation_until"
            | "opening_hours"
            | "kabupaten"
            | "kecamatan"
            | "fakultas"
            | "jurusan"
            | "sold_count"
          >
        >)
    | null;
};

export type Report = {
  id: string;
  item_id: string | null;
  review_id: string | null;
  reporter_id: string | null;
  alasan: string;
  status: "baru" | "ditinjau" | "selesai";
  created_at: string;
  items?: Pick<Item, "nama_barang"> | null;
};

export const KATEGORI_LIST: Kategori[] = ["Fashion", "Buku", "Elektronik", "Karya PMW", "Lainnya"];
export const KONDISI_LIST: Kondisi[] = ["Baru", "Seperti Baru", "Bekas Layak Pakai"];

/**
 * Closed lists, mirrored by CHECK constraints in
 * 20260917090000_location_faculty_tags.sql. Changing one means changing both —
 * free text would give "purwokerto", "Purwokerto Utara" and "pwt" as three
 * separate filter options and make the facet useless.
 */
export const KABUPATEN_LIST = [
  "Banyumas",
  "Purbalingga",
  "Banjarnegara",
  "Cilacap",
  "Kebumen",
  "Purworejo",
  "Wonosobo",
  "Brebes",
  "Tegal",
  "Pemalang",
  "Lainnya",
] as const;

export type Kabupaten = (typeof KABUPATEN_LIST)[number];

// Written the way students say them out loud, not the way the rectorate does.
export const FAKULTAS_LIST = [
  "FEB",
  "FH",
  "FISIP",
  "FKIP",
  "FT",
  "FMIPA",
  "Faperta",
  "Fapet",
  "FPIK",
  "FIB",
  "FK",
  "FIKes",
  "Biologi",
  "Pascasarjana",
] as const;

export type Fakultas = (typeof FAKULTAS_LIST)[number];

export const FAKULTAS_LABEL: Record<Fakultas, string> = {
  FEB: "Ekonomi & Bisnis",
  FH: "Hukum",
  FISIP: "Ilmu Sosial & Ilmu Politik",
  FKIP: "Keguruan & Ilmu Pendidikan",
  FT: "Teknik",
  FMIPA: "MIPA",
  Faperta: "Pertanian",
  Fapet: "Peternakan",
  FPIK: "Perikanan & Ilmu Kelautan",
  FIB: "Ilmu Budaya",
  FK: "Kedokteran",
  FIKes: "Ilmu-ilmu Kesehatan",
  Biologi: "Biologi",
  Pascasarjana: "Pascasarjana",
};

export const MAX_TAGS = 5;

/**
 * Grouped only so the picker is scannable — an item may carry any tag from any
 * group, because the five categories do not line up with how people describe
 * what they are selling.
 */
export const TAG_GROUPS = [
  { label: "Fashion", tags: ["Baju", "Celana", "Jaket", "Sepatu", "Tas", "Hijab", "Aksesori"] },
  { label: "Elektronik", tags: ["HP", "Laptop", "Charger", "Kabel", "Aksesori Elektronik"] },
  {
    label: "Akademik",
    tags: [
      "Buku Kuliah",
      "Modul",
      "Alat Tulis",
      "Alat Praktikum",
      "Jas Lab",
      "Perlengkapan Kuliah",
      "Kalkulator",
    ],
  },
  { label: "Kos", tags: ["Peralatan Kos", "Furnitur", "Peralatan Dapur", "Dekorasi"] },
  { label: "Lainnya", tags: ["Hobi", "Olahraga", "Kendaraan", "Makanan", "Jasa"] },
] as const;

export const TAG_LIST: string[] = TAG_GROUPS.flatMap((group) => [...group.tags]);
