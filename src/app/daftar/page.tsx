"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { CAMPUS_EMAIL_REGEX, MIN_PASSWORD_LENGTH, validatePassword } from "@/lib/validation";
import { friendlyAuthError } from "@/lib/auth-errors";
import { AuthShell, AuthField, AuthAlert, AuthNotice, authButtonClass } from "@/components/auth-ui";

export default function DaftarPage() {
  const supabase = createClient();
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [konfirmasi, setKonfirmasi] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "sent">("idle");
  const [resendState, setResendState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [resendError, setResendError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    const errors: Record<string, string> = {};
    if (!nama.trim()) errors.nama = "Nama wajib diisi";
    if (!CAMPUS_EMAIL_REGEX.test(email.trim())) errors.email = "Gunakan email kampus @mhs.unsoed.ac.id";
    const passwordError = validatePassword(password, konfirmasi);
    if (passwordError) errors.password = passwordError;

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setStatus("submitting");
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { nama: nama.trim() },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/profil`,
      },
    });

    if (error) {
      setFormError(friendlyAuthError(error));
      setStatus("idle");
    } else {
      setStatus("sent");
    }
  }

  async function handleResend() {
    setResendState("sending");
    setResendError("");
    const { error } = await supabase.auth.resend({ type: "signup", email: email.trim() });
    if (error) {
      setResendError(friendlyAuthError(error));
      setResendState("error");
    } else {
      setResendState("sent");
    }
  }

  if (status === "sent") {
    return (
      <AuthShell title="Cek email kamu">
        <AuthNotice title="Satu langkah lagi">
          <p>
            Kami kirim link konfirmasi ke <strong className="text-text-primary">{email}</strong>.
            Buka email itu lalu klik tombol konfirmasinya. Cukup sekali saja — setelah itu kamu
            bisa masuk pakai password.
          </p>
          <p className="mt-2">Kalau kamu memang sudah pernah daftar, langsung masuk saja.</p>
        </AuthNotice>

        <div className="mt-5 flex flex-col gap-3 text-center">
          {resendState === "sent" ? (
            <p className="text-sm text-text-secondary">Email konfirmasi sudah dikirim ulang.</p>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={resendState === "sending"}
              className="text-sm font-medium text-primary-dark underline underline-offset-4 disabled:opacity-60 min-h-[44px]"
            >
              {resendState === "sending" ? "Mengirim ulang..." : "Belum masuk? Kirim ulang email"}
            </button>
          )}
          {resendState === "error" && <AuthAlert>{resendError}</AuthAlert>}
          <Link href="/login" className="text-sm text-text-secondary underline underline-offset-4">
            Ke halaman masuk
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Daftar UnLoved"
      subtitle={
        <>
          Khusus civitas akademika, gunakan email <strong>@mhs.unsoed.ac.id</strong>
        </>
      }
      footer={
        <>
          Sudah punya akun?{" "}
          <Link href="/login" className="text-primary-dark font-medium underline underline-offset-4">
            Masuk
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <AuthField
          id="nama"
          label="Nama"
          type="text"
          autoComplete="name"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          placeholder="Nama kamu"
          error={fieldErrors.nama}
        />
        <AuthField
          id="email"
          label="Email Kampus"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@mhs.unsoed.ac.id"
          error={fieldErrors.email}
        />
        <AuthField
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          hint={`Minimal ${MIN_PASSWORD_LENGTH} karakter`}
          error={fieldErrors.password}
        />
        <AuthField
          id="konfirmasi"
          label="Ulangi Password"
          type="password"
          autoComplete="new-password"
          value={konfirmasi}
          onChange={(e) => setKonfirmasi(e.target.value)}
        />

        {formError && <AuthAlert>{formError}</AuthAlert>}

        <button type="submit" disabled={status === "submitting"} className={authButtonClass}>
          {status === "submitting" ? "Mendaftarkan..." : "Daftar"}
        </button>
      </form>
    </AuthShell>
  );
}
