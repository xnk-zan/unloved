import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Item } from "@/lib/types";
import { formatRupiah, formatTanggal, sellerLabel } from "@/lib/format";
import { hoursToday, shopStatus } from "@/lib/shop-hours";
import WhatsAppButton from "@/components/whatsapp-button";
import ReportModal from "@/components/report-modal";
import PhotoGallery from "@/components/photo-gallery";
import ShopStatusBadge from "@/components/shop-status-badge";
import VerifiedBadge from "@/components/verified-badge";

type Params = Promise<{ id: string }>;

async function getItem(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("items")
    .select(
      "*, profiles(id, nama, slug, shop_name, wa_template, email_verified_at, vacation_until, opening_hours)"
    )
    .eq("id", id)
    .maybeSingle();
  return data as Item | null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const item = await getItem(id);
  if (!item) return { title: "Barang tidak ditemukan" };

  const title = `${item.nama_barang} — ${formatRupiah(item.harga)}`;
  const description = `Dijual di UnLoved: ${item.nama_barang}, kondisi ${item.kondisi}. ${
    item.deskripsi ?? ""
  }`.slice(0, 160);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: item.foto_urls[0] }],
      type: "website",
    },
  };
}

export default async function ItemDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const item = await getItem(id);
  if (!item) notFound();

  const sellerName = sellerLabel(item.profiles);
  const status = shopStatus(item.profiles ?? {});
  const todayHours = hoursToday(item.profiles?.opening_hours);

  return (
    <div
      className={`max-w-[1000px] mx-auto w-full px-4 md:px-6 lg:px-10 py-8 grid md:grid-cols-2 gap-8 ${
        item.status === "tersedia" ? "pb-28 sm:pb-8" : ""
      }`}
    >
      <div className="relative">
        <PhotoGallery photos={item.foto_urls} alt={item.nama_barang} />
        {item.status === "terjual" && (
          <span className="absolute top-3 left-3 bg-warning text-white px-3 py-1 rounded-full text-xs font-semibold z-10">
            Terjual
          </span>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <span className="inline-block bg-secondary/70 text-text-primary px-2.5 py-0.5 rounded-full text-xs font-semibold mb-2">
            {item.kategori}
          </span>
          <h1 className="font-heading text-2xl md:text-3xl font-semibold text-text-primary">
            {item.nama_barang}
          </h1>
          <p className="text-2xl font-bold text-primary-dark mt-2">{formatRupiah(item.harga)}</p>
        </div>

        <div className="flex items-center flex-wrap gap-x-3 gap-y-2 text-sm text-text-secondary">
          <span className="bg-border/30 px-2.5 py-1 rounded-md">{item.kondisi}</span>
          {item.profiles && (
            <span className="flex items-center gap-1.5">
              Penjual:{" "}
              <Link
                href={`/toko/${item.profiles.slug}`}
                className="text-primary-dark font-medium underline underline-offset-4"
              >
                {sellerName}
              </Link>
              {item.profiles.email_verified_at && <VerifiedBadge />}
              <ShopStatusBadge status={status} />
            </span>
          )}
        </div>

        {item.deskripsi && (
          <p className="text-text-primary leading-relaxed whitespace-pre-wrap">{item.deskripsi}</p>
        )}

        {/* The seller still reads WhatsApp when the shop is shut, so the button
            stays live — the note sets expectations instead of blocking the only
            route to a deal. Nothing is shown for a seller who never set hours. */}
        {item.status === "tersedia" && status === "libur" && (
          <p
            role="status"
            className="bg-warning/10 border border-warning/40 text-warning rounded-btn p-3 text-sm"
          >
            {sellerName} sedang libur sampai {formatTanggal(item.profiles!.vacation_until!)}. Pesanmu
            tetap bisa dikirim, balasannya menyusul setelah penjual kembali.
          </p>
        )}

        {item.status === "tersedia" && status === "tutup" && (
          <p
            role="status"
            className="bg-border/30 border border-border text-text-secondary rounded-btn p-3 text-sm"
          >
            {todayHours
              ? `${sellerName} sedang tutup. Hari ini buka ${todayHours[0]} - ${todayHours[1]}.`
              : `${sellerName} sedang tutup hari ini.`}{" "}
            Pesanmu tetap bisa dikirim sekarang.
          </p>
        )}

        {item.status === "tersedia" && status === "buka" && todayHours && (
          <p className="text-text-secondary text-sm">
            Buka hari ini {todayHours[0]} - {todayHours[1]}.
          </p>
        )}

        {item.status === "tersedia" ? (
          /* Inline on desktop; on a phone the same button lives in the bar below
             so the primary action stays under the thumb while you read. */
          <div className="hidden sm:block">
            <WhatsAppButton
              wa={item.wa}
              sellerName={sellerName}
              itemName={item.nama_barang}
              price={item.harga}
              template={item.profiles?.wa_template}
              sellerId={item.profiles?.id}
            />
          </div>
        ) : (
          <p className="text-warning font-medium text-sm">Barang ini sudah terjual.</p>
        )}

        <div>
          <ReportModal itemId={item.id} />
        </div>
      </div>

      {item.status === "tersedia" && (
        <div className="sm:hidden fixed left-0 right-0 above-tabbar z-40 glass border-t border-border/60 px-4 py-3">
          <WhatsAppButton
            wa={item.wa}
            sellerName={sellerName}
            itemName={item.nama_barang}
            price={item.harga}
            template={item.profiles?.wa_template}
            sellerId={item.profiles?.id}
          />
        </div>
      )}
    </div>
  );
}
