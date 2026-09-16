import Link from "next/link";
import Image from "next/image";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { jakartaDaysAgo } from "@/lib/shop-hours";
import VerifiedBadge from "@/components/verified-badge";
import SignOutButton from "@/components/sign-out-button";
import ShareButton from "@/components/share-button";
import ReviewForm from "@/components/review-form";
import { ACCENT_BG, type Profile } from "@/lib/types";

export const metadata: Metadata = {
  title: "Toko Saya",
  robots: { index: false },
};

type Me = Pick<
  Profile,
  | "id"
  | "nama"
  | "slug"
  | "shop_name"
  | "avatar_url"
  | "accent"
  | "email_verified_at"
  | "is_suspended"
  | "is_admin"
  | "created_at"
>;

export default async function TokoSayaPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/profil");

  const [
    { data: profile, error },
    { data: items },
    { data: events },
    { data: mySales },
    { data: purchases },
    { data: myReviews },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "id, nama, slug, shop_name, avatar_url, accent, email_verified_at, is_suspended, is_admin, created_at"
      )
      .eq("id", user.id)
      .single(),
    supabase.from("items").select("id, harga, status").eq("user_id", user.id),
    supabase.from("shop_events").select("kind, day").eq("profile_id", user.id),
    supabase.from("sales").select("id, item_id, final_price").eq("seller_id", user.id),
    supabase
      .from("sales")
      .select("id, seller_id, items(nama_barang), profiles!sales_seller_id_fkey(nama, shop_name)")
      .eq("buyer_id", user.id),
    supabase.from("reviews").select("sale_id").eq("buyer_id", user.id),
  ]);

  if (error || !profile) {
    return (
      <div className="max-w-[880px] mx-auto w-full px-4 py-16 text-center">
        <p role="alert" className="text-warning font-medium">
          Gagal memuat toko kamu. Coba muat ulang halaman.
        </p>
      </div>
    );
  }

  const me = profile as Me;
  const rows = (items as { id: string; harga: number; status: string }[] | null) ?? [];
  const sold = rows.filter((i) => i.status === "terjual");
  const live = rows.filter((i) => i.status === "tersedia");

  // The recorded deal price wins; listings sold before that existed fall back
  // to the asking price, so the figure stays an estimate only where it must be.
  const saleRows = (mySales as { item_id: string; final_price: number | null }[] | null) ?? [];
  const priceByItem = new Map(saleRows.map((s) => [s.item_id, s.final_price]));
  const estimatedCount = sold.filter((i) => !priceByItem.get(i.id)).length;
  const earned = sold.reduce((sum, i) => sum + (priceByItem.get(i.id) ?? i.harga), 0);
  const onDisplay = live.reduce((sum, i) => sum + i.harga, 0);

  const reviewedSaleIds = new Set(((myReviews as { sale_id: string }[] | null) ?? []).map((r) => r.sale_id));
  const pendingReviews = (
    (purchases as
      | {
          id: string;
          seller_id: string;
          items: { nama_barang: string } | null;
          profiles: { nama: string; shop_name: string | null } | null;
        }[]
      | null) ?? []
  ).filter((p) => !reviewedSaleIds.has(p.id));
  const title = me.shop_name?.trim() || me.nama;
  // the project has moved domains once already, so read it rather than hardcode it
  const host = (await headers()).get("host") ?? "unloved.cloud";

  const eventRows = (events as { kind: string; day: string }[] | null) ?? [];
  const since = jakartaDaysAgo(7);
  const visitors = eventRows.filter((e) => e.kind === "view").length;
  const waClicks = eventRows.filter((e) => e.kind === "wa").length;
  const visitorsWeek = eventRows.filter((e) => e.kind === "view" && e.day >= since).length;

  return (
    <div className="max-w-[880px] mx-auto w-full px-4 md:px-6 py-8 flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <div
          className={`relative w-14 h-14 rounded-full overflow-hidden shrink-0 ${ACCENT_BG[me.accent]}`}
        >
          {me.avatar_url ? (
            <Image src={me.avatar_url} alt="" fill sizes="56px" className="object-cover" />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center font-heading text-xl text-accent-ink">
              {title.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <h1 className="font-heading text-2xl md:text-3xl font-semibold text-text-primary flex items-center gap-2 flex-wrap">
            {title}
            {me.email_verified_at && <VerifiedBadge size="md" />}
          </h1>
          <p className="text-text-secondary text-sm">Bergabung {formatTanggal(me.created_at)}</p>
        </div>
      </div>

      {me.is_suspended && (
        <p
          role="alert"
          className="bg-warning/10 border border-warning/40 text-warning rounded-card p-4 text-sm"
        >
          Toko kamu sedang dibekukan admin, jadi kamu belum bisa memasang barang baru. Hubungi
          pengelola UnLoved kalau ini keliru.
        </p>
      )}

      <section className="bg-surface border border-border rounded-card p-5 shadow-soft">
        <p className="text-text-secondary text-sm">Alamat toko kamu</p>
        <p className="font-heading text-lg text-text-primary mt-1 break-all">
          {host}/toko/{me.slug}
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          <ShareButton path={`/toko/${me.slug}`} title={`${title} di UnLoved`} />
          <Link
            href={`/toko/${me.slug}`}
            className="inline-flex items-center px-4 py-2.5 rounded-btn border border-border text-sm font-medium text-text-primary hover:bg-border/30 transition-colors min-h-[44px]"
          >
            Lihat sebagai pembeli
          </Link>
          <Link
            href="/pengaturan"
            className="inline-flex items-center px-4 py-2.5 rounded-btn border border-border text-sm font-medium text-text-primary hover:bg-border/30 transition-colors min-h-[44px]"
          >
            Atur tampilan toko
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2 bg-surface border border-border rounded-card p-5 shadow-soft">
          <p className="text-text-secondary text-sm">Uang masuk</p>
          <p className="font-heading text-4xl font-semibold text-primary-dark mt-1">
            {formatRupiah(earned)}
          </p>
          <p className="text-text-secondary text-xs mt-2 max-w-prose">
            {estimatedCount === 0
              ? `Dari harga deal yang kamu catat untuk ${sold.length} barang terjual.`
              : `Dari ${sold.length} barang terjual. ${estimatedCount} di antaranya belum punya catatan harga deal, jadi dipakai harga pasangnya dan angka itu masih perkiraan.`}
          </p>
        </div>

        <StatTile label="Nilai barang dipajang" value={formatRupiah(onDisplay)} />
        <StatTile label="Barang aktif" value={String(live.length)} />
      </section>

      {pendingReviews.length > 0 && (
        <section className="bg-surface border border-border rounded-card p-5 shadow-soft">
          <h2 className="font-heading text-lg font-semibold text-text-primary">
            Belum kamu ulas
          </h2>
          <p className="text-text-secondary text-sm mt-0.5 mb-4">
            Penjual menandai kamu sebagai pembelinya. Ceritakan pengalamannya biar mahasiswa lain
            tahu.
          </p>
          <ul className="flex flex-col gap-3">
            {pendingReviews.map((p) => (
              <li key={p.id}>
                <ReviewForm
                  saleId={p.id}
                  sellerId={p.seller_id}
                  itemName={p.items?.nama_barang ?? "Barang"}
                  shopName={p.profiles?.shop_name?.trim() || p.profiles?.nama || "Penjual"}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="bg-surface border border-border rounded-card p-5 shadow-soft">
        <h2 className="font-heading text-lg font-semibold text-text-primary">Kunjungan Toko</h2>
        <p className="text-text-secondary text-sm mt-0.5 mb-4">
          Dihitung per pengunjung per hari, jadi orang yang membuka berkali-kali tetap terhitung
          satu. Robot dan pratinjau tautan tidak masuk hitungan.
        </p>
        <dl className="grid grid-cols-3 gap-4">
          <div>
            <dt className="text-text-secondary text-sm">Pengunjung</dt>
            <dd className="font-heading text-2xl font-semibold text-text-primary">{visitors}</dd>
          </div>
          <div>
            <dt className="text-text-secondary text-sm">7 hari terakhir</dt>
            <dd className="font-heading text-2xl font-semibold text-text-primary">
              {visitorsWeek}
            </dd>
          </div>
          <div>
            <dt className="text-text-secondary text-sm">Klik WhatsApp</dt>
            <dd className="font-heading text-2xl font-semibold text-primary-dark">{waClicks}</dd>
          </div>
        </dl>
      </section>

      <section className="bg-surface border border-border rounded-card p-5 shadow-soft">
        <h2 className="font-heading text-lg font-semibold text-text-primary">QR Toko</h2>
        <p className="text-text-secondary text-sm mt-0.5 mb-4">
          Cetak dan tempel di stand atau lapakmu. Yang memindai langsung mendarat di etalase ini.
        </p>
        <div className="flex items-center gap-4 flex-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG served by our own route */}
          <img
            src={`/toko/${me.slug}/qr`}
            alt={`Kode QR menuju toko ${title}`}
            width={132}
            height={132}
            className="rounded-btn border border-border bg-surface"
          />
          <a
            href={`/toko/${me.slug}/qr`}
            download={`qr-${me.slug}.svg`}
            className="inline-flex items-center px-4 py-2.5 rounded-btn border border-border text-sm font-medium text-text-primary hover:bg-border/30 transition-colors min-h-[44px]"
          >
            Unduh QR
          </a>
        </div>
      </section>

      <section className="flex flex-col sm:flex-row gap-3">
        <Link
          href="/jual"
          className="flex-1 text-center bg-primary hover:bg-primary-hover text-on-primary font-semibold py-3 px-5 rounded-btn transition-colors min-h-[44px] inline-flex items-center justify-center"
        >
          + Jual Barang
        </Link>
        <Link
          href="/listing-saya"
          className="flex-1 text-center border border-border hover:bg-border/30 text-text-primary font-medium py-3 px-5 rounded-btn transition-colors min-h-[44px] inline-flex items-center justify-center"
        >
          Kelola Listing
        </Link>
        {me.is_admin && (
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

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface border border-border rounded-card p-5 shadow-soft">
      <p className="text-text-secondary text-sm">{label}</p>
      <p className="font-heading text-2xl font-semibold text-text-primary mt-1">{value}</p>
    </div>
  );
}
