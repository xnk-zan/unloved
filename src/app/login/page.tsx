"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { friendlyAuthError } from "@/lib/auth-errors";
import { AuthShell, AuthField, AuthAlert, authButtonClass } from "@/components/auth-ui";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const next = searchParams.get("next") ?? "/";
  const linkInvalid = searchParams.get("error") === "link_invalid";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting">("idle");
  const [errorMsg, setErrorMsg] = useState(linkInvalid ? "Link sudah dipakai atau tidak valid. Masuk pakai password kamu ya." : "");
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [resendState, setResendState] = useState<"idle" | "sending" | "sent">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");
    setNeedsConfirm(false);

    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });

    if (error) {
      setErrorMsg(friendlyAuthError(error));
      setNeedsConfirm(error.code === "email_not_confirmed");
      setStatus("idle");
      return;
    }

    router.push(next);
    router.refresh();
  }

  async function handleResend() {
    setResendState("sending");
    const { error } = await supabase.auth.resend({ type: "signup", email: email.trim() });
    if (error) {
      setErrorMsg(friendlyAuthError(error));
      setResendState("idle");
    } else {
      setResendState("sent");
    }
  }

  return (
    <AuthShell
      title="Masuk ke UnLoved"
      subtitle={
        <>
          Khusus civitas akademika, gunakan email <strong>@mhs.unsoed.ac.id</strong>
        </>
      }
      footer={
        <>
          Belum punya akun?{" "}
          <Link href="/daftar" className="text-primary-dark font-medium underline underline-offset-4">
            Daftar
          </Link>
        </>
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
        <AuthField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {errorMsg && <AuthAlert>{errorMsg}</AuthAlert>}

        {needsConfirm &&
          (resendState === "sent" ? (
            <p className="text-sm text-text-secondary">
              Email konfirmasi sudah dikirim ulang. Cek inbox kamu.
            </p>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={resendState === "sending"}
              className="text-sm font-medium text-primary-dark underline underline-offset-4 text-left disabled:opacity-60"
            >
              {resendState === "sending" ? "Mengirim ulang..." : "Kirim ulang email konfirmasi"}
            </button>
          ))}

        <button type="submit" disabled={status === "submitting"} className={authButtonClass}>
          {status === "submitting" ? "Memproses..." : "Masuk"}
        </button>

        <Link
          href="/lupa-password"
          className="text-sm text-text-secondary underline underline-offset-4 text-center"
        >
          Lupa password?
        </Link>
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthShell title="Masuk ke UnLoved">{null}</AuthShell>}>
      <LoginForm />
    </Suspense>
  );
}
