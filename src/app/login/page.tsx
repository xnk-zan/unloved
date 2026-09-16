"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { CAMPUS_EMAIL_REGEX } from "@/lib/validation";
import type { AuthError } from "@supabase/supabase-js";

function friendlyAuthError(error: AuthError): string {
  const isRateLimited =
    error.status === 429 ||
    error.code === "over_email_send_rate_limit" ||
    error.code === "over_request_rate_limit";
  if (isRateLimited) {
    return "Lagi banyak yang coba masuk bareng. Tunggu beberapa menit lalu coba lagi ya.";
  }
  return error.message;
}

export default function LoginPage() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const supabase = createClient();

  useEffect(() => {
    if (searchParams.get("error") === "link_invalid") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading error state from URL on mount
      setErrorMsg("Link sudah dipakai atau tidak valid. Minta link baru ya.");
      setStatus("error");
    }
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!CAMPUS_EMAIL_REGEX.test(email.trim())) {
      setErrorMsg("Gunakan email kampus @mhs.unsoed.ac.id");
      setStatus("error");
      return;
    }
    setStatus("submitting");
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim() });
    if (error) {
      setErrorMsg(friendlyAuthError(error));
      setStatus("error");
    } else {
      setStatus("sent");
    }
  }

  return (
    <div className="max-w-sm mx-auto w-full px-4 py-16">
      <h1 className="font-heading text-2xl font-semibold text-center mb-1">Masuk ke UnLoved</h1>
      <p className="text-text-secondary text-sm text-center mb-8">
        Khusus civitas akademika, gunakan email <strong>@mhs.unsoed.ac.id</strong>
      </p>

      {status === "sent" ? (
        <div className="bg-secondary/30 border border-border rounded-card p-4 text-center">
          <p className="text-text-primary font-medium">Cek email kamu</p>
          <p className="text-text-secondary text-sm mt-1">
            Kami kirim link masuk ke {email}. Buka email, lalu klik tombol konfirmasi di sana —
            link tetap bisa dipakai walau sudah &ldquo;dibuka&rdquo; duluan oleh sistem scan email
            kampus.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label htmlFor="email" className="text-sm text-text-secondary">
            Email Kampus
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@mhs.unsoed.ac.id"
            className="border border-border rounded-btn px-3.5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 min-h-[44px]"
          />
          {status === "error" && <p className="text-warning text-sm">{errorMsg}</p>}
          <button
            type="submit"
            disabled={status === "submitting"}
            className="bg-primary hover:bg-primary-dark text-text-primary font-semibold py-3 rounded-btn transition-colors disabled:opacity-60 min-h-[44px]"
          >
            {status === "submitting" ? "Mengirim..." : "Kirim Link Masuk"}
          </button>
        </form>
      )}
    </div>
  );
}
