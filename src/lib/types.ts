export type Kategori = "Fashion" | "Buku" | "Elektronik" | "Karya PMW" | "Lainnya";
export type Kondisi = "Baru" | "Seperti Baru" | "Bekas Layak Pakai";
export type ItemStatus = "tersedia" | "terjual" | "disembunyikan";

// email is not selectable by anon/authenticated — read it from the auth session instead
export type Profile = {
  id: string;
  nama: string;
  email_verified_at: string | null;
  is_suspended: boolean;
  is_admin: boolean;
  created_at: string;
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
  created_at: string;
  profiles?: Pick<Profile, "id" | "nama" | "email_verified_at"> | null;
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
