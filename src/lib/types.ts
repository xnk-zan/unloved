export type Kategori = "Fashion" | "Buku" | "Elektronik" | "Karya PMW" | "Lainnya";
export type Kondisi = "Baru" | "Seperti Baru" | "Bekas Layak Pakai";
export type ItemStatus = "tersedia" | "terjual" | "disembunyikan";

import type { OpeningHours } from "@/lib/shop-hours";

export type Accent = "rose" | "sage" | "lavender" | "amber" | "sky" | "clay";

export type SectionKey = "pengumuman" | "unggulan" | "etalase";

export const DEFAULT_SECTION_ORDER: SectionKey[] = ["pengumuman", "unggulan", "etalase"];

export const SECTION_LABEL: Record<SectionKey, string> = {
  pengumuman: "Pengumuman",
  unggulan: "Barang Unggulan",
  etalase: "Etalase",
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
  instagram: string | null;
  cod_area: string | null;
  announcement: string | null;
  section_order: SectionKey[] | null;
  has_physical_shop: boolean;
  maps_url: string | null;
  shop_address: string | null;
  opening_hours: OpeningHours | null;
  vacation_until: string | null;
  email_verified_at: string | null;
  is_suspended: boolean;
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
  user_id: string;
  nama_barang: string;
  kategori: Kategori;
  harga: number;
  kondisi: Kondisi;
  deskripsi: string | null;
  foto_urls: string[];
  wa: string;
  status: ItemStatus;
  section_id: string | null;
  featured_rank: number | null;
  created_at: string;
  profiles?: Pick<Profile, "id" | "nama" | "email_verified_at"> &
    Partial<Pick<Profile, "slug" | "shop_name">> | null;
};

export type Report = {
  id: string;
  item_id: string;
  reporter_id: string | null;
  alasan: string;
  status: "baru" | "ditinjau" | "selesai";
  created_at: string;
  items?: Pick<Item, "nama_barang"> | null;
};

export const KATEGORI_LIST: Kategori[] = ["Fashion", "Buku", "Elektronik", "Karya PMW", "Lainnya"];
export const KONDISI_LIST: Kondisi[] = ["Baru", "Seperti Baru", "Bekas Layak Pakai"];
