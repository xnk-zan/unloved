export const WA_REGEX = /^(\+62|62|0)8[0-9]{7,11}$/;
export const CAMPUS_EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@mhs\.unsoed\.ac\.id$/i;

// Mirrors the CHECK constraint on profiles.maps_url. A free-text URL behind a
// button labelled "Google Maps" would otherwise be an open redirect.
export const MAPS_URL_REGEX =
  /^https:\/\/(www\.)?(google\.[a-z]{2,3}(\.[a-z]{2})?\/maps|maps\.google\.[a-z]{2,3}(\.[a-z]{2})?|maps\.app\.goo\.gl|goo\.gl\/maps)([/?#]|$)/;

// kept in sync with "Minimum password length" in the Supabase Auth dashboard
export const MIN_PASSWORD_LENGTH = 8;

export function validatePassword(password: string, confirm: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password minimal ${MIN_PASSWORD_LENGTH} karakter`;
  }
  if (password !== confirm) return "Konfirmasi password tidak cocok";
  return null;
}

export type ItemFormInput = {
  nama_barang: string;
  kategori: string;
  harga: string;
  kondisi: string;
  deskripsi: string;
  wa: string;
};

export function validateItemForm(input: ItemFormInput) {
  const errors: Partial<Record<keyof ItemFormInput, string>> = {};

  if (!input.nama_barang.trim()) errors.nama_barang = "Nama barang wajib diisi";
  else if (input.nama_barang.length > 100) errors.nama_barang = "Maksimal 100 karakter";

  if (!input.kategori) errors.kategori = "Pilih kategori";
  if (!input.kondisi) errors.kondisi = "Pilih kondisi barang";

  const harga = Number(input.harga);
  if (!input.harga || Number.isNaN(harga) || harga <= 0) errors.harga = "Harga harus lebih dari 0";

  if (input.deskripsi.length > 500) errors.deskripsi = "Maksimal 500 karakter";

  if (!WA_REGEX.test(input.wa.trim())) errors.wa = "Format nomor WA tidak valid (contoh: 08123456789)";

  return errors;
}
