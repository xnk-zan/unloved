import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { formatTanggal } from "@/lib/format";
import VerifiedBadge from "@/components/verified-badge";
import SignOutButton from "@/components/sign-out-button";
import type { Profile } from "@/lib/types";

export const metadata: Metadata = {
  title: "Profil Saya",
  robots: { index: false },
};

export default async function ProfilPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/profil");

  const [{ data: profile, error }, { count: aktif }, { count: terjual }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, nama, email_verified_at, is_suspended, is_admin, created_at")
      .eq("id", user.id)
      .single(),
    supabase
      .from("items")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "tersedia"),
    supabase
      .from("items")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "terjual"),
  ]);

  if (error || !profile) {
    return (
      <div className="max-w-[720px] mx-auto w-full px-4 py-16 text-center">
        <p className="text-warning font-medium">Gagal memuat profil. Coba muat ulang halaman.</p>
      </div>
    );
  }

  const p = profile as Profile;

  return (
    <div className="max-w-[720px] mx-auto w-full px-4 md:px-6 py-8 flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-semibold text-text-primary">
          Profil Saya
        </h1>
        <p className="text-text-secondary mt-1">Ringkasan akun dan aktivitas kamu di UnLoved.</p>
      </div>

      {p.is_suspended && (
        <p role="alert" className="bg-warning/10 border border-warning/40 text-warning rounded-card p-4 text-sm">
          Akun kamu sedang dibekukan admin, jadi kamu belum bisa memasang barang baru. Hubungi
          pengelola UnLoved kalau ini keliru.
        </p>
      )}

      <section className="bg-surface border border-border rounded-card p-5 shadow-soft">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-heading text-xl font-semibold text-text-primary">{p.nama}</h2>
              {p.email_verified_at && <VerifiedBadge size="md" />}
            </div>
            <p className="text-text-secondary text-sm mt-1 break-all">{user.email}</p>
          </div>
          <Link
            href="/pengaturan"
            className="shrink-0 inline-flex items-center px-4 py-2.5 rounded-btn border border-border text-sm font-medium text-text-primary hover:bg-border/30 transition-colors min-h-[44px]"
          >
            Pengaturan
          </Link>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm border-t border-border pt-4">
          <div>
            <dt className="text-text-secondary">Bergabung</dt>
            <dd className="text-text-primary font-medium">{formatTanggal(p.created_at)}</dd>
          </div>
          <div>
            <dt className="text-text-secondary">Nomor WA</dt>
            <dd className="text-text-primary font-medium">
              {(user.user_metadata?.wa as string | undefined) ?? "Belum diatur"}
            </dd>
          </div>
        </dl>
      </section>

      <section className="grid grid-cols-2 gap-4">
        <StatTile label="Listing aktif" value={aktif ?? 0} />
        <StatTile label="Sudah terjual" value={terjual ?? 0} />
      </section>

      <section className="flex flex-col sm:flex-row gap-3">
        <Link
          href="/listing-saya"
          className="flex-1 text-center bg-primary hover:bg-primary-dark text-text-primary font-semibold py-3 px-5 rounded-btn transition-colors min-h-[44px] inline-flex items-center justify-center"
        >
          Kelola Listing Saya
        </Link>
        <Link
          href="/jual"
          className="flex-1 text-center border border-border hover:bg-border/30 text-text-primary font-medium py-3 px-5 rounded-btn transition-colors min-h-[44px] inline-flex items-center justify-center"
        >
          + Jual Barang
        </Link>
        {p.is_admin && (
          <Link
            href="/admin"
            className="flex-1 text-center border border-border hover:bg-border/30 text-text-primary font-medium py-3 px-5 rounded-btn transition-colors min-h-[44px] inline-flex items-center justify-center"
          >
            Panel Admin
          </Link>
        )}
      </section>

      <div className="sm:hidden">
        <SignOutButton className="w-full inline-flex items-center justify-center py-3 px-5 rounded-btn border border-warning/40 text-warning font-medium min-h-[44px]" />
      </div>
    </div>
  );
}

function StatTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-surface border border-border rounded-card p-4 shadow-soft">
      <p className="font-heading text-3xl font-semibold text-primary-dark">{value}</p>
      <p className="text-text-secondary text-sm mt-0.5">{label}</p>
    </div>
  );
}
