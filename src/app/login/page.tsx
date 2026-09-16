"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
  if (error.message === "Token has expired or is invalid") {
    return "Kode salah atau sudah kedaluwarsa";
  }
  return error.message;
}

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const supabase = createClient();

  useEffect(() => {
    if (searchParams.get("error") === "link_invalid") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading error state from URL on mount
      setErrorMsg("Link sudah kedaluwarsa atau tidak valid. Minta kode baru ya.");
      setStatus("error");
    }
  }, [searchParams]);

  async function handleSendCode(e: React.FormEvent) {
    e.preventDefault();
    if (!CAMPUS_EMAIL_REGEX.test(email.trim())) {
      setErrorMsg("Gunakan email kampus @mhs.unsoed.ac.id");
      setStatus("error");
      return;
    }
    setStatus("submitting");
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setErrorMsg(friendlyAuthError(error));
      setStatus("error");
    } else {
      setStatus("idle");
      setStep("code");
    }
  }

  async function handleVerifyCode(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: "email",
    });
    if (error) {
      setErrorMsg(friendlyAuthError(error));
      setStatus("error");
    } else {
      router.push("/");
      router.refresh();
    }
  }

  return (
    <div className="max-w-sm mx-auto w-full px-4 py-16">
      <h1 className="font-heading text-2xl font-semibold text-center mb-1">Masuk ke UnLoved</h1>
      <p className="text-text-secondary text-sm text-center mb-8">
        Khusus civitas akademika, gunakan email <strong>@mhs.unsoed.ac.id</strong>
      </p>

      {step === "email" ? (
        <form onSubmit={handleSendCode} className="flex flex-col gap-3">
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
            {status === "submitting" ? "Mengirim..." : "Kirim Kode Login"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyCode} className="flex flex-col gap-3">
          <div className="bg-secondary/30 border border-border rounded-card p-4 text-center mb-2">
            <p className="text-text-primary font-medium">Cek email kamu</p>
            <p className="text-text-secondary text-sm mt-1">
              Kami kirim kode 6 digit ke {email}. Masukkan kodenya di bawah (bukan klik link di
              email, supaya tidak kedaluwarsa).
            </p>
          </div>
          <label htmlFor="code" className="text-sm text-text-secondary">
            Kode 6 Digit
          </label>
          <input
            id="code"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="123456"
            className="border border-border rounded-btn px-3.5 py-3 text-sm tracking-[0.3em] text-center focus:outline-none focus:ring-2 focus:ring-primary/40 min-h-[44px]"
          />
          {status === "error" && <p className="text-warning text-sm">{errorMsg}</p>}
          <button
            type="submit"
            disabled={status === "submitting" || code.length !== 6}
            className="bg-primary hover:bg-primary-dark text-text-primary font-semibold py-3 rounded-btn transition-colors disabled:opacity-60 min-h-[44px]"
          >
            {status === "submitting" ? "Memverifikasi..." : "Masuk"}
          </button>
          <button
            type="button"
            onClick={() => {
              setStep("email");
              setCode("");
              setStatus("idle");
            }}
            className="text-sm text-text-secondary underline underline-offset-2"
          >
            Ganti email
          </button>
        </form>
      )}
    </div>
  );
}
