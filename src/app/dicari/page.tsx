import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { formatRupiah, formatTanggal, sellerLabel, toWhatsAppNumber, waOfferMessage } from "@/lib/format";
import { jakartaToday } from "@/lib/shop-hours";
import VerifiedBadge from "@/components/verified-badge";
import type { Item } from "@/lib/types";

export const revalidate = 60;

const DESCRIPTION =
  "Mahasiswa Unsoed yang sedang mencari barang tertentu. Punya barangnya? Tawarkan langsung lewat WhatsApp.";

export const metadata: Metadata = {
  title: "Barang Dicari",
  description: DESCRIPTION,
  alternates: { canonical: "/dicari" },
  openGraph: { title: "Barang Dicari", description: DESCRIPTION, url: "/dicari", type: "website" },
  twitter: { card: "summary_large_image", title: "Barang Dicari", description: DESCRIPTION },
};

export default async function DicariPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("items")
    .select("*, profiles!inner(id, nama, shop_name, slug, email_verified_at, kabupaten, kecamatan)")
    .eq("kind", "cari")
    .eq("status", "tersedia")
    // An expired request is noise: the deadline has passed and nobody is still
    // waiting for an answer. Requests with no deadline never expire.
    .or(`deadline.is.null,deadline.gte.${jakartaToday()}`)
    .order("created_at", { ascending: false })
    .limit(50);

  const requests = (data as Item[]) ?? [];

  return (
    <div className="max-w-[900px] mx-auto w-full px-4 md:px-6 lg:px-10 py-8">
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-semibold text-text-primary">
            Barang Dicari
          </h1>
          <p className="text-text-secondary mt-1 max-w-prose">
            Mahasiswa yang lagi nyari barang tertentu. Kalau kamu punya, langsung tawarkan.
          </p>
        </div>
        <Link
          href="/dicari/baru"
          className="pressable inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-on-primary font-semibold px-5 py-3 rounded-btn transition-colors min-h-[44px]"
        >
          Pasang Permintaan
        </Link>
      </div>

      {error ? (
        <p role="alert" className="text-warning font-medium text-center py-16">
          Gagal memuat permintaan. Coba muat ulang halaman.
        </p>
      ) : requests.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-border/30 flex items-center justify-center mb-4 text-text-secondary">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.35-4.35"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <h2 className="font-heading text-xl">Belum ada yang lagi nyari</h2>
          <p className="text-text-secondary max-w-sm mt-1">
            Kalau kamu butuh sesuatu dan nggak nemu di katalog, pasang permintaan — siapa tahu ada
            kakak tingkat yang punya.
          </p>
          <Link
            href="/dicari/baru"
            className="mt-6 inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-on-primary font-semibold px-5 py-3 rounded-btn transition-colors min-h-[44px]"
          >
            Pasang Permintaan
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {requests.map((request) => (
            <li key={request.id}>
              <RequestRow request={request} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function RequestRow({ request }: { request: Item }) {
  const requesterName = sellerLabel(request.profiles);
  const lokasi = [request.profiles?.kecamatan, request.profiles?.kabupaten]
    .filter(Boolean)
    .join(", ");

  const waHref = `https://wa.me/${toWhatsAppNumber(request.wa)}?text=${encodeURIComponent(
    waOfferMessage(requesterName, request.nama_barang)
  )}`;

  return (
    <article className="bg-surface border border-border rounded-card p-4 shadow-soft">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="min-w-0">
          <span className="inline-block bg-secondary/70 text-text-primary px-2.5 py-0.5 rounded-full text-xs font-semibold mb-2">
            {request.kategori}
          </span>
          <h2 className="font-heading text-lg font-medium text-text-primary">
            {request.nama_barang}
          </h2>
          <p className="text-text-secondary text-sm mt-0.5">
            Budget sampai{" "}
            <span className="font-semibold text-primary-dark">{formatRupiah(request.harga)}</span>
            {" · "}
            {request.kondisi}
          </p>
        </div>
      </div>

      {request.deskripsi && (
        <p className="text-text-primary text-sm leading-relaxed whitespace-pre-wrap mt-3">
          {request.deskripsi}
        </p>
      )}

      <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-sm text-text-secondary mt-3">
        <span className="flex items-center gap-1.5">
          Dicari{" "}
          <Link
            href={`/toko/${request.profiles?.slug}`}
            className="text-primary-dark font-medium underline underline-offset-4"
          >
            {requesterName}
          </Link>
          {request.profiles?.email_verified_at && <VerifiedBadge />}
        </span>
        {lokasi && <span>{lokasi}</span>}
        {request.deadline && <span>Sampai {formatTanggal(request.deadline)}</span>}
      </div>

      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="pressable mt-4 inline-flex items-center justify-center gap-2 bg-whatsapp text-whatsapp-ink font-semibold px-5 py-2.5 rounded-btn min-h-[44px]"
      >
        Tawarkan Barang
      </a>
    </article>
  );
}
