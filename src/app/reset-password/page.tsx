"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { MIN_PASSWORD_LENGTH, validatePassword } from "@/lib/validation";
import { friendlyAuthError } from "@/lib/auth-errors";
import { AuthShell, AuthField, AuthAlert, authButtonClass } from "@/components/auth-ui";

export default function ResetPasswordPage() {
  const router = useRouter();
  const supabase = createClient();
  const [sessionState, setSessionState] = useState<"checking" | "ready" | "missing">("checking");
  const [password, setPassword] = useState("");
  const [konfirmasi, setKonfirmasi] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting">("idle");

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (active) setSessionState(data.user ? "ready" : "missing");
    });
    return () => {
      active = false;
    };
  }, [supabase]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const passwordError = validatePassword(password, konfirmasi);
    setFieldError(passwordError ?? "");
    if (passwordError) return;

    setStatus("submitting");
    setErrorMsg("");
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setErrorMsg(friendlyAuthError(error));
      setStatus("idle");
      return;
    }

    router.push("/profil");
    router.refresh();
  }

  if (sessionState === "checking") {
    return (
      <AuthShell title="Password Baru">
        <div className="h-32 rounded-card bg-border/30 animate-pulse" aria-label="Memuat" />
      </AuthShell>
    );
  }

  if (sessionState === "missing") {
    return (
      <AuthShell title="Link tidak berlaku">
        <AuthAlert>
          Link reset sudah dipakai atau kedaluwarsa. Minta link baru dari halaman lupa password.
        </AuthAlert>
        <div className="mt-5 text-center">
          <Link
            href="/lupa-password"
            className="text-sm text-primary-dark font-medium underline underline-offset-4"
          >
            Minta link baru
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Password Baru" subtitle="Buat password baru untuk akun UnLoved kamu.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <AuthField
          id="password"
          label="Password Baru"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          hint={`Minimal ${MIN_PASSWORD_LENGTH} karakter`}
          error={fieldError}
        />
        <AuthField
          id="konfirmasi"
          label="Ulangi Password Baru"
          type="password"
          autoComplete="new-password"
          value={konfirmasi}
          onChange={(e) => setKonfirmasi(e.target.value)}
        />
        {errorMsg && <AuthAlert>{errorMsg}</AuthAlert>}
        <button type="submit" disabled={status === "submitting"} className={authButtonClass}>
          {status === "submitting" ? "Menyimpan..." : "Simpan Password"}
        </button>
      </form>
    </AuthShell>
  );
}
