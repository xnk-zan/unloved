"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { WA_REGEX, MIN_PASSWORD_LENGTH, validatePassword } from "@/lib/validation";
import { friendlyAuthError } from "@/lib/auth-errors";
import { AuthField, AuthAlert, authButtonClass } from "@/components/auth-ui";
import VerifiedBadge from "@/components/verified-badge";

type Feedback = { tone: "ok" | "error"; message: string } | null;

function FeedbackLine({ feedback }: { feedback: Feedback }) {
  if (!feedback) return null;
  if (feedback.tone === "error") return <AuthAlert>{feedback.message}</AuthAlert>;
  return (
    <p role="status" className="text-sm text-primary-dark font-medium">
      {feedback.message}
    </p>
  );
}

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="bg-surface border border-border rounded-card p-5 shadow-soft">
      <h2 className="font-heading text-lg font-semibold text-text-primary">{title}</h2>
      <p className="text-text-secondary text-sm mt-0.5 mb-4">{description}</p>
      {children}
    </section>
  );
}

export default function SettingsForm({
  userId,
  email,
  initialNama,
  initialWa,
  emailVerifiedAt,
}: {
  userId: string;
  email: string;
  initialNama: string;
  initialWa: string | null;
  emailVerifiedAt: string | null;
}) {
  const router = useRouter();
  const supabase = createClient();

  const [nama, setNama] = useState(initialNama);
  const [wa, setWa] = useState(initialWa ?? "");
  const [profilBusy, setProfilBusy] = useState(false);
  const [profilFeedback, setProfilFeedback] = useState<Feedback>(null);
  const [namaError, setNamaError] = useState("");
  const [waError, setWaError] = useState("");

  const [passwordLama, setPasswordLama] = useState("");
  const [passwordBaru, setPasswordBaru] = useState("");
  const [konfirmasi, setKonfirmasi] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<Feedback>(null);
  const [passwordError, setPasswordError] = useState("");

  const [resendState, setResendState] = useState<"idle" | "sending" | "sent">("idle");
  const [resendFeedback, setResendFeedback] = useState<Feedback>(null);

  async function handleProfilSubmit(e: React.FormEvent) {
    e.preventDefault();
    setProfilFeedback(null);

    const namaTrimmed = nama.trim();
    const waTrimmed = wa.trim();
    setNamaError(namaTrimmed ? "" : "Nama wajib diisi");
    setWaError(!waTrimmed || WA_REGEX.test(waTrimmed) ? "" : "Format nomor WA tidak valid (contoh: 08123456789)");
    if (!namaTrimmed || (waTrimmed && !WA_REGEX.test(waTrimmed))) return;

    setProfilBusy(true);

    const { error: namaError } = await supabase
      .from("profiles")
      .update({ nama: namaTrimmed })
      .eq("id", userId);
    if (namaError) {
      setProfilBusy(false);
      setProfilFeedback({ tone: "error", message: `Gagal menyimpan nama: ${namaError.message}` });
      return;
    }

    // the default WA number is personal, so it lives in auth metadata rather than the public profiles row
    const { error: waUpdateError } = await supabase.auth.updateUser({
      data: { wa: waTrimmed || null },
    });
    setProfilBusy(false);
    if (waUpdateError) {
      setProfilFeedback({ tone: "error", message: `Gagal menyimpan nomor WA: ${waUpdateError.message}` });
      return;
    }

    setProfilFeedback({ tone: "ok", message: "Profil tersimpan." });
    router.refresh();
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPasswordFeedback(null);

    const validation = validatePassword(passwordBaru, konfirmasi);
    setPasswordError(validation ?? "");
    if (validation) return;

    setPasswordBusy(true);

    // re-check the old password before allowing the change; Supabase does not require it by default
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email,
      password: passwordLama,
    });
    if (verifyError) {
      setPasswordBusy(false);
      setPasswordFeedback({ tone: "error", message: "Password lama salah." });
      return;
    }

    const { error } = await supabase.auth.updateUser({ password: passwordBaru });
    setPasswordBusy(false);

    if (error) {
      setPasswordFeedback({ tone: "error", message: friendlyAuthError(error) });
      return;
    }

    setPasswordLama("");
    setPasswordBaru("");
    setKonfirmasi("");
    setPasswordFeedback({ tone: "ok", message: "Password berhasil diganti." });
  }

  async function handleResend() {
    setResendState("sending");
    setResendFeedback(null);
    const { error } = await supabase.auth.resend({ type: "signup", email });
    if (error) {
      setResendState("idle");
      setResendFeedback({ tone: "error", message: friendlyAuthError(error) });
      return;
    }
    setResendState("sent");
    setResendFeedback({ tone: "ok", message: "Email verifikasi sudah dikirim ulang." });
  }

  return (
    <div className="flex flex-col gap-5">
      <Section title="Profil" description="Nama ini yang dilihat pembeli di katalog dan halaman barang kamu.">
        <form onSubmit={handleProfilSubmit} className="flex flex-col gap-4" noValidate>
          <AuthField
            id="nama"
            label="Nama"
            type="text"
            autoComplete="name"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            error={namaError}
          />
          <AuthField
            id="wa"
            label="Nomor WhatsApp"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            value={wa}
            onChange={(e) => setWa(e.target.value)}
            placeholder="08123456789"
            hint="Dipakai sebagai isian awal saat kamu memasang barang baru."
            error={waError}
          />
          <FeedbackLine feedback={profilFeedback} />
          <button type="submit" disabled={profilBusy} className={`${authButtonClass} self-start`}>
            {profilBusy ? "Menyimpan..." : "Simpan Profil"}
          </button>
        </form>
      </Section>

      <Section title="Password" description="Ganti password akun UnLoved kamu.">
        <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-4" noValidate>
          <AuthField
            id="password-lama"
            label="Password Lama"
            type="password"
            autoComplete="current-password"
            required
            value={passwordLama}
            onChange={(e) => setPasswordLama(e.target.value)}
          />
          <AuthField
            id="password-baru"
            label="Password Baru"
            type="password"
            autoComplete="new-password"
            required
            value={passwordBaru}
            onChange={(e) => setPasswordBaru(e.target.value)}
            hint={`Minimal ${MIN_PASSWORD_LENGTH} karakter`}
            error={passwordError}
          />
          <AuthField
            id="password-konfirmasi"
            label="Ulangi Password Baru"
            type="password"
            autoComplete="new-password"
            required
            value={konfirmasi}
            onChange={(e) => setKonfirmasi(e.target.value)}
          />
          <FeedbackLine feedback={passwordFeedback} />
          <button type="submit" disabled={passwordBusy} className={`${authButtonClass} self-start`}>
            {passwordBusy ? "Menyimpan..." : "Ganti Password"}
          </button>
        </form>
      </Section>

      <Section title="Email & Verifikasi" description="Email kampus kamu dipakai untuk masuk dan tidak bisa diganti.">
        <dl className="text-sm flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <dt className="text-text-secondary">Email</dt>
            <dd className="text-text-primary font-medium break-all">{email}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 flex-wrap border-t border-border pt-3">
            <dt className="text-text-secondary">Status</dt>
            <dd>
              {emailVerifiedAt ? (
                <VerifiedBadge size="md" />
              ) : (
                <span className="text-warning font-medium">Belum diverifikasi</span>
              )}
            </dd>
          </div>
        </dl>

        {!emailVerifiedAt && (
          <div className="mt-4 flex flex-col gap-2 items-start">
            <button
              type="button"
              onClick={handleResend}
              disabled={resendState !== "idle"}
              className="text-sm font-medium text-primary-dark underline underline-offset-4 disabled:opacity-60 min-h-[44px]"
            >
              {resendState === "sending" ? "Mengirim ulang..." : "Kirim ulang email verifikasi"}
            </button>
            <FeedbackLine feedback={resendFeedback} />
          </div>
        )}
      </Section>
    </div>
  );
}
