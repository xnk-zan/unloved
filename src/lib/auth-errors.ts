import type { AuthError } from "@supabase/supabase-js";

export function friendlyAuthError(error: AuthError): string {
  if (
    error.status === 429 ||
    error.code === "over_email_send_rate_limit" ||
    error.code === "over_request_rate_limit"
  ) {
    return "Lagi banyak yang coba bareng. Tunggu beberapa menit lalu coba lagi ya.";
  }

  switch (error.code) {
    case "invalid_credentials":
      return "Email atau password salah.";
    case "email_not_confirmed":
      return "Email kamu belum dikonfirmasi. Cek inbox lalu klik link konfirmasinya.";
    case "weak_password":
      return "Password terlalu lemah, coba yang lebih panjang.";
    case "same_password":
      return "Password baru harus beda dari password lama.";
    case "user_already_exists":
    case "email_exists":
      return "Email ini sudah terdaftar. Coba masuk atau pakai menu lupa password.";
  }

  // the signup trigger rejects non-campus emails, which surfaces as a generic DB error
  if (error.message.includes("Database error saving new user")) {
    return "Pendaftaran ditolak. Gunakan email kampus @mhs.unsoed.ac.id.";
  }

  return error.message;
}
