"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { EmailOtpType } from "@supabase/supabase-js";

export default function ConfirmLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const supabase = createClient();

  const tokenHash = searchParams.get("token_hash");
  const type = (searchParams.get("type") as EmailOtpType | null) ?? "email";
  const next = searchParams.get("next") ?? "/";

  async function handleConfirm() {
    if (!tokenHash) return;
    setStatus("submitting");
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (error) {
      setErrorMsg(
        error.status === 429
          ? "Lagi banyak yang coba masuk bareng. Tunggu beberapa menit lalu coba lagi ya."
          : "Link sudah dipakai atau tidak valid. Minta link baru dari halaman masuk ya."
      );
      setStatus("error");
    } else {
      router.push(next);
      router.refresh();
    }
  }

  if (!tokenHash) {
    return (
      <div className="max-w-sm mx-auto w-full px-4 py-16 text-center">
        <p className="text-warning">Link tidak valid.</p>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto w-full px-4 py-16 text-center">
      <h1 className="font-heading text-2xl font-semibold mb-2">Konfirmasi Masuk</h1>
      <p className="text-text-secondary text-sm mb-6">
        Klik tombol di bawah untuk menyelesaikan proses masuk ke UnLoved.
      </p>
      {status === "error" && <p className="text-warning text-sm mb-4">{errorMsg}</p>}
      <button
        type="button"
        onClick={handleConfirm}
        disabled={status === "submitting"}
        className="bg-primary hover:bg-primary-dark text-text-primary font-semibold py-3 px-6 rounded-btn transition-colors disabled:opacity-60 min-h-[44px] w-full"
      >
        {status === "submitting" ? "Memproses..." : "Konfirmasi & Masuk"}
      </button>
    </div>
  );
}
