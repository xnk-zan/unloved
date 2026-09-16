"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { CAMPUS_EMAIL_REGEX } from "@/lib/validation";
import { friendlyAuthError } from "@/lib/auth-errors";
import { AuthShell, AuthField, AuthAlert, AuthNotice, authButtonClass } from "@/components/auth-ui";

export default function LupaPasswordPage() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "sent">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!CAMPUS_EMAIL_REGEX.test(email.trim())) {
      setErrorMsg("Gunakan email kampus @mhs.unsoed.ac.id");
      return;
    }

    setStatus("submitting");
    setErrorMsg("");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });

    if (error) {
      setErrorMsg(friendlyAuthError(error));
      setStatus("idle");
    } else {
      setStatus("sent");
    }
  }

  if (status === "sent") {
    return (
      <AuthShell title="Cek email kamu">
        <AuthNotice title="Link reset terkirim">
          <p>
            Kami kirim link untuk mengatur ulang password ke{" "}
            <strong className="text-text-primary">{email}</strong>. Link ini cuma berlaku sebentar,
            jadi buka sekarang ya.
          </p>
        </AuthNotice>
        <div className="mt-5 text-center">
          <Link href="/login" className="text-sm text-text-secondary underline underline-offset-4">
            Kembali ke halaman masuk
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Lupa Password"
      subtitle="Masukkan email kampus kamu, nanti kami kirim link untuk membuat password baru."
      footer={
        <Link href="/login" className="underline underline-offset-4">
          Kembali ke halaman masuk
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <AuthField
          id="email"
          label="Email Kampus"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@mhs.unsoed.ac.id"
        />
        {errorMsg && <AuthAlert>{errorMsg}</AuthAlert>}
        <button type="submit" disabled={status === "submitting"} className={authButtonClass}>
          {status === "submitting" ? "Mengirim..." : "Kirim Link Reset"}
        </button>
      </form>
    </AuthShell>
  );
}
