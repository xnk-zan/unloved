export type Kategori = "Fashion" | "Buku" | "Elektronik" | "Karya PMW" | "Lainnya";
export type Kondisi = "Baru" | "Seperti Baru" | "Bekas Layak Pakai";
export type ItemStatus = "tersedia" | "terjual";

export type Profile = {
  id: string;
  email: string;
  nama: string;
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
  profiles?: Pick<Profile, "nama"> | null;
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
