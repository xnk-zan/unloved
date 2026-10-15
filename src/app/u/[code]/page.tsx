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
import SellerScoreBadge from "@/components/seller-score-badge";
import ShareButton from "@/components/share-button";
import { sellerScore } from "@/lib/seller-score";
import VerifiedBadge from "@/components/verified-badge";
import ItemCard from "@/components/item-card";
import ItemViewPing from "@/components/item-view-ping";

type Params = Promise<{ code: string }>;

async function getItem(code: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("items")
    .select(
      "*, profiles(id, nama, slug, shop_name, wa_template, email_verified_at, vacation_until, opening_hours, kabupaten, kecamatan, fakultas, jurusan, sold_count)"
    )
    .eq("short_code", code)
    // A want-to-buy post has no seller-listing page of its own; it lives on
    // /dicari instead, so this route 404s for one rather than rendering it
    // backwards (as something for sale, with a buy-this WhatsApp draft).
    .eq("kind", "jual")
    .maybeSingle();
  return data as Item | null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { code } = await params;
  const item = await getItem(code);
  if (!item) return { title: "Barang tidak ditemukan" };

  const title = `${item.nama_barang} — ${formatRupiah(item.harga)}`;
  const description = `Dijual di UnLoved: ${item.nama_barang}, kondisi ${item.kondisi}. ${
    item.deskripsi ?? ""
  }`.slice(0, 160);

  const images = item.foto_urls?.length ? [{ url: item.foto_urls[0] }] : undefined;

  return {
    title,
    description,
    alternates: { canonical: `/u/${item.short_code}` },
    openGraph: {
      title,
      description,
      url: `/u/${item.short_code}`,
      images,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images,
    },
  };
}

export default async function ItemDetailPage({ params }: { params: Params }) {
  const { code } = await params;
  const item = await getItem(code);
  if (!item) notFound();

  const sellerName = sellerLabel(item.profiles);
  const status = shopStatus(item.profiles ?? {});
  const todayHours = hoursToday(item.profiles?.opening_hours);
  // The seller's location stands in for the item's: a student sells from where
  // they live, so asking per listing would be friction that buys nothing.
  const lokasi = [item.profiles?.kecamatan, item.profiles?.kabupaten].filter(Boolean).join(", ");

  // Fetched here rather than inside getItem, which generateMetadata also calls
  // and which would otherwise run this query twice per request.
  const sellerId = item.profiles?.id;
  const supabase = await createClient();
  const { data: ratingRows } = sellerId
    ? await supabase.from("reviews").select("rating").eq("seller_id", sellerId)
    : { data: null };
  const score = sellerScore(((ratingRows as { rating: number }[] | null) ?? []).map((r) => r.rating));

  // A failed lookup just drops the row: it is a nicety, not the page's job.
  const { data: moreRows } = sellerId
    ? await supabase
        .from("items")
        .select(
          "*, profiles!inner(id, nama, shop_name, email_verified_at, vacation_until, opening_hours, kabupaten, kecamatan, fakultas, jurusan)"
        )
        .eq("user_id", sellerId)
        .eq("kind", "jual")
        .eq("status", "tersedia")
        .neq("id", item.id)
        .order("created_at", { ascending: false })
        .limit(6)
    : { data: null };
  const moreItems = (moreRows as Item[] | null) ?? [];

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Katalog", item: "https://unloved.cloud/" },
      {
        "@type": "ListItem",
        position: 2,
        name: item.kategori,
        item: `https://unloved.cloud/?kategori=${encodeURIComponent(item.kategori)}`,
      },
      { "@type": "ListItem", position: 3, name: item.nama_barang },
    ],
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.nama_barang,
    description: item.deskripsi ?? undefined,
    category: item.kategori,
    image: item.foto_urls,
    offers: {
      "@type": "Offer",
      price: item.harga,
      priceCurrency: "IDR",
      availability:
        item.status === "tersedia"
          ? "https://schema.org/InStock"
          : "https://schema.org/SoldOut",
      url: `https://unloved.cloud/u/${item.short_code}`,
      ...(item.profiles && {
        seller: { "@type": "Organization", name: sellerName, url: `https://unloved.cloud/toko/${item.profiles.slug}` },
      }),
    },
  };

  return (
    <div
      className={`container-wide max-w-[1320px] py-8 ${
        item.status === "tersedia" ? "pb-28 sm:pb-8" : ""
      }`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([jsonLd, breadcrumbLd]) }}
      />
      <ItemViewPing itemId={item.id} />
      <nav aria-label="Jejak halaman" className="hidden sm:block mb-6 text-sm text-text-secondary">
        <ol className="flex items-center gap-2 min-w-0">
          <li>
            <Link href="/" className="hover:text-text-primary transition-colors">
              Katalog
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href={`/?kategori=${encodeURIComponent(item.kategori)}`}
              className="hover:text-text-primary transition-colors"
            >
              {item.kategori}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="truncate text-text-primary">
            {item.nama_barang}
          </li>
        </ol>
      </nav>

      <div className="grid md:grid-cols-2 lg:grid-cols-[minmax(0,1.3fr)_minmax(360px,1fr)] gap-8 lg:gap-12">
      <div className="relative">
        <PhotoGallery photos={item.foto_urls} alt={item.nama_barang} />
        {item.status === "terjual" && (
          <span className="absolute top-3 left-3 bg-warning text-white px-3 py-1 rounded-full text-xs font-semibold z-10">
            Terjual
          </span>
        )}
      </div>

      <div className="flex flex-col gap-4 lg:sticky lg:top-24 self-start">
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
          <span className="bg-secondary px-2.5 py-1 rounded-md">{item.kondisi}</span>
          {(item.view_count ?? 0) > 0 && <span>Dilihat {item.view_count} kali</span>}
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
              <SellerScoreBadge score={score} quiet />
              {(item.profiles.sold_count ?? 0) > 0 && (
                <span className="whitespace-nowrap">· Terjual {item.profiles.sold_count}</span>
              )}
            </span>
          )}
        </div>

        {(lokasi || item.profiles?.fakultas) && (
          <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-sm text-text-secondary">
            {lokasi && (
              <span className="flex items-center gap-1.5">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.7" />
                </svg>
                {lokasi}
              </span>
            )}
            {item.profiles?.fakultas && (
              <span>
                {item.profiles.fakultas}
                {item.profiles.jurusan ? ` · ${item.profiles.jurusan}` : ""}
              </span>
            )}
          </div>
        )}

        {item.tags && item.tags.length > 0 && (
          /* Each tag is a way back into the catalogue, which is the only reason
             tags earn their place here. */
          <ul className="flex flex-wrap gap-2">
            {item.tags.map((tag) => (
              <li key={tag}>
                <Link
                  href={`/?tag=${encodeURIComponent(tag)}`}
                  className="pressable inline-flex items-center min-h-[36px] px-3 rounded-full border border-border bg-surface text-xs font-medium text-text-secondary hover:text-primary-dark hover:border-primary-dark transition-colors"
                >
                  {tag}
                </Link>
              </li>
            ))}
          </ul>
        )}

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

        <div className="flex items-center gap-3">
          <ShareButton path={`/u/${item.short_code}`} title={item.nama_barang} kind="Barang" />
          <ReportModal itemId={item.id} />
        </div>
      </div>

      </div>

      {moreItems.length > 0 && item.profiles && (
        <section aria-labelledby="more-heading" className="mt-16">
          <div className="flex items-end justify-between gap-4 mb-5">
            <h2 id="more-heading" className="font-heading text-xl md:text-2xl font-semibold">
              Barang lain dari {sellerName}
            </h2>
            <Link
              href={`/toko/${item.profiles.slug}`}
              className="text-sm font-medium text-primary-dark underline underline-offset-4 whitespace-nowrap"
            >
              Lihat toko
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 lg:gap-6">
            {moreItems.map((other) => (
              <ItemCard key={other.id} item={other} />
            ))}
          </div>
        </section>
      )}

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
