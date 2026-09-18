import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { formatTanggal, sellerLabel } from "@/lib/format";
import { formatHours, isOnVacation, shopStatus } from "@/lib/shop-hours";
import { partitionShopItems } from "@/lib/shop-layout";
import ItemCard from "@/components/item-card";
import VerifiedBadge from "@/components/verified-badge";
import ShareButton from "@/components/share-button";
import ShopStatusBadge from "@/components/shop-status-badge";
import SellerScoreBadge from "@/components/seller-score-badge";
import { sellerScore } from "@/lib/seller-score";
import WhatsAppButton from "@/components/whatsapp-button";
import ShopViewPing from "@/components/shop-view-ping";
import ShopReviews from "@/components/shop-reviews";
import {
  accentSurface,
  DEFAULT_SECTION_ORDER,
  PAYMENT_METHODS,
  type Item,
  type Profile,
  type Review,
  type ShopSection,
} from "@/lib/types";

export const revalidate = 60;

type Params = Promise<{ slug: string }>;

type Shop = Pick<
  Profile,
  | "id"
  | "nama"
  | "slug"
  | "shop_name"
  | "bio"
  | "avatar_url"
  | "banner_url"
  | "accent"
  | "accent_hex"
  | "about"
  | "payment_methods"
  | "shopee_url"
  | "tokopedia_url"
  | "tiktok_username"
  | "linktree_url"
  | "instagram"
  | "cod_area"
  | "kabupaten"
  | "kecamatan"
  | "fakultas"
  | "jurusan"
  | "announcement"
  | "section_order"
  | "has_physical_shop"
  | "maps_url"
  | "shop_address"
  | "opening_hours"
  | "vacation_until"
  | "email_verified_at"
  | "created_at"
>;

async function getShop(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select(
      "id, nama, slug, shop_name, bio, avatar_url, banner_url, accent, accent_hex, about, payment_methods, shopee_url, tokopedia_url, tiktok_username, linktree_url, instagram, cod_area, kabupaten, kecamatan, fakultas, jurusan, announcement, section_order, has_physical_shop, maps_url, shop_address, opening_hours, vacation_until, email_verified_at, created_at"
    )
    .eq("slug", slug)
    .maybeSingle();
  return data as Shop | null;
}

function shopTitle(shop: Shop) {
  return sellerLabel(shop);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const shop = await getShop(slug);
  if (!shop) return { title: "Toko tidak ditemukan" };

  const title = `${shopTitle(shop)} — Toko di UnLoved`;
  const description =
    shop.bio?.trim() ||
    `Lihat barang preloved & karya yang dijual ${shopTitle(shop)}, mahasiswa Unsoed, di UnLoved.`;
  // The image itself comes from opengraph-image.tsx (Next picks it up by
  // file convention), which draws the shop name and stock count in the
  // seller's own colour — a banner alone says less. It's referenced here too
  // so `images` isn't empty for crawlers that read the metadata object only.
  const ogImage = `/toko/${slug}/opengraph-image`;

  return {
    title,
    description,
    alternates: { canonical: `/toko/${slug}` },
    openGraph: {
      title,
      description,
      url: `/toko/${slug}`,
      images: [{ url: ogImage, width: 1200, height: 630 }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function TokoPage({ params }: { params: Params }) {
  const { slug } = await params;
  const shop = await getShop(slug);
  if (!shop) notFound();

  const supabase = await createClient();
  const [
    { data: items, error },
    { data: soldItems },
    { data: sectionRows },
    { data: reviewRows },
    { data: viewer },
  ] = await Promise.all([
    supabase
      .from("items")
      .select("*, profiles(id, nama, email_verified_at, vacation_until, opening_hours)")
      .eq("user_id", shop.id)
      .eq("status", "tersedia")
      .eq("kind", "jual")
      .order("created_at", { ascending: false }),
    // Fetched in full rather than counted: a sold listing is the shop's track
    // record, and hiding it behind a number throws that away.
    supabase
      .from("items")
      .select("*, profiles(id, nama, email_verified_at, vacation_until, opening_hours)")
      .eq("user_id", shop.id)
      .eq("status", "terjual")
      .eq("kind", "jual")
      .order("created_at", { ascending: false })
      .limit(24),
    supabase
      .from("shop_sections")
      .select("id, user_id, nama, position")
      .eq("user_id", shop.id)
      .order("position"),
    supabase
      .from("reviews")
      .select("*, profiles!reviews_buyer_id_fkey(nama, shop_name)")
      .eq("seller_id", shop.id)
      .order("created_at", { ascending: false }),
    supabase.auth.getUser(),
  ]);

  const title = shopTitle(shop);
  const onVacation = isOnVacation(shop.vacation_until);
  const visibleItems = (items as Item[]) ?? [];
  const activeCount = visibleItems.length;
  const status = shopStatus(shop);
  const schedule = formatHours(shop.opening_hours);

  // profiles has no phone number — it moved to auth metadata, which other users
  // cannot read. Every listing carries the seller's number, so the newest one is
  // the only source a visitor's browser can reach.
  const contactWa = visibleItems[0]?.wa ?? null;
  const sold = (soldItems as Item[]) ?? [];
  const lokasi = [shop.kecamatan, shop.kabupaten].filter(Boolean).join(", ");
  const score = sellerScore(((reviewRows as Review[]) ?? []).map((r) => r.rating));

  const accentTheme = accentSurface(shop.accent, shop.accent_hex);
  const sections = (sectionRows as ShopSection[]) ?? [];
  const blockOrder =
    shop.section_order?.length === DEFAULT_SECTION_ORDER.length
      ? shop.section_order
      : DEFAULT_SECTION_ORDER;

  const { featured, grouped, ungrouped } = partitionShopItems(visibleItems, sections);

  const sameAs = [
    shop.instagram && `https://instagram.com/${shop.instagram}`,
    shop.tiktok_username && `https://tiktok.com/@${shop.tiktok_username}`,
    shop.shopee_url,
    shop.tokopedia_url,
    shop.linktree_url,
  ].filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": shop.has_physical_shop ? "LocalBusiness" : "Organization",
    name: title,
    description: shop.bio || undefined,
    image: shop.avatar_url || undefined,
    url: `https://unloved.cloud/toko/${shop.slug}`,
    ...(sameAs.length > 0 && { sameAs }),
    ...(shop.has_physical_shop &&
      shop.shop_address && {
        address: { "@type": "PostalAddress", streetAddress: shop.shop_address, addressLocality: shop.kabupaten },
      }),
  };

  return (
    <div className="max-w-[1200px] mx-auto w-full px-4 md:px-6 lg:px-10 py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ShopViewPing shopId={shop.id} />
      <header className="bg-surface border border-border rounded-card overflow-hidden shadow-soft mb-8">
        <div
          className={`relative w-full aspect-[3/1] ${accentTheme.className}`}
          style={accentTheme.style}
        >
          {shop.banner_url && (
            <Image
              src={shop.banner_url}
              alt=""
              fill
              sizes="(max-width: 1200px) 100vw, 1200px"
              className="object-cover"
              priority
            />
          )}
        </div>

        <div className="px-5 pb-5">
          <div className="flex items-end gap-4 -mt-10 sm:-mt-12">
            <div
              className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-4 border-surface shrink-0 ${accentTheme.className}`}
              style={accentTheme.style}
            >
              {shop.avatar_url ? (
                <Image
                  src={shop.avatar_url}
                  alt={`Foto profil ${title}`}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center font-heading text-2xl">
                  {title.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="pb-1 hidden sm:block">
              <ShareButton path={`/toko/${shop.slug}`} title={`${title} di UnLoved`} />
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 flex-wrap">
            <h1 className="font-heading text-2xl md:text-3xl font-semibold text-text-primary">
              {title}
            </h1>
            {shop.email_verified_at && <VerifiedBadge size="md" />}
            <ShopStatusBadge status={status} />
          </div>

          {shop.shop_name && <p className="text-text-secondary text-sm mt-0.5">oleh {shop.nama}</p>}

          <div className="mt-2">
            <SellerScoreBadge score={score} />
          </div>

          {onVacation && (
            <p
              role="status"
              className="mt-3 bg-warning/10 border border-warning/40 text-warning rounded-btn p-3 text-sm"
            >
              Toko ini sedang libur sampai {formatTanggal(shop.vacation_until!)}. Barangnya
              tetap bisa dilihat, dan pesan WhatsApp akan dibalas setelah penjual kembali.
            </p>
          )}

          {shop.bio && (
            <p className="text-text-primary mt-3 max-w-prose leading-relaxed">{shop.bio}</p>
          )}

          {shop.about && (
            <details className="mt-3">
              <summary className="cursor-pointer text-sm font-medium text-primary-dark min-h-[44px] flex items-center">
                Tentang toko ini
              </summary>
              <p className="text-text-primary max-w-prose leading-relaxed whitespace-pre-wrap mt-1">
                {shop.about}
              </p>
            </details>
          )}

          {shop.payment_methods && shop.payment_methods.length > 0 && (
            <div className="mt-4">
              <p className="text-sm text-text-secondary mb-1.5">Pembayaran diterima</p>
              <div className="flex flex-wrap gap-2">
                {PAYMENT_METHODS.filter((m) => shop.payment_methods!.includes(m.id)).map((m) => (
                  <span
                    key={m.id}
                    className="text-xs font-semibold px-2.5 py-1 rounded-full bg-border/40 text-text-primary"
                  >
                    {m.label}
                  </span>
                ))}
              </div>
            </div>
          )}

          {shop.has_physical_shop && (shop.maps_url || shop.shop_address) && (
            <div className="mt-4 border border-border rounded-btn p-3.5">
              <p className="text-sm font-medium text-text-primary">Bisa didatangi langsung</p>
              {shop.shop_address && (
                <p className="text-sm text-text-secondary mt-0.5">{shop.shop_address}</p>
              )}
              {shop.maps_url && (
                <a
                  href={shop.maps_url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="mt-3 inline-flex items-center gap-2 px-4 py-2.5 rounded-btn bg-secondary/50 hover:bg-secondary/70 text-text-primary text-sm font-medium transition-colors min-h-[44px]"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                    <circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.8" />
                  </svg>
                  Buka di Google Maps
                </a>
              )}
            </div>
          )}

          {schedule.length > 0 && (
            <details className="mt-4 border border-border rounded-btn">
              <summary className="cursor-pointer text-sm font-medium text-text-primary p-3.5 min-h-[44px] flex items-center">
                Jam buka
              </summary>
              <dl className="px-3.5 pb-3.5 text-sm flex flex-col gap-1">
                {schedule.map((row) => (
                  <div key={row.label} className="flex justify-between gap-4">
                    <dt className="text-text-secondary">{row.label}</dt>
                    <dd className="text-text-primary font-medium">{row.range}</dd>
                  </div>
                ))}
              </dl>
            </details>
          )}

          <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <div className="flex gap-1.5">
              <dt className="text-text-secondary">Barang aktif</dt>
              <dd className="font-semibold text-text-primary">{activeCount}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="text-text-secondary">Terjual</dt>
              <dd className="font-semibold text-text-primary">{sold.length}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="text-text-secondary">Bergabung</dt>
              <dd className="font-semibold text-text-primary">{formatTanggal(shop.created_at)}</dd>
            </div>
          </dl>

          {(shop.cod_area ||
            lokasi ||
            shop.fakultas ||
            shop.instagram ||
            shop.tiktok_username ||
            shop.shopee_url ||
            shop.tokopedia_url ||
            shop.linktree_url) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {lokasi && (
                <span className="inline-flex items-center gap-1.5 text-sm text-text-secondary bg-border/30 px-3 py-1.5 rounded-full">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                    <circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.8" />
                  </svg>
                  {lokasi}
                </span>
              )}
              {shop.fakultas && (
                <span className="inline-flex items-center text-sm text-text-secondary bg-border/30 px-3 py-1.5 rounded-full">
                  {shop.fakultas}
                  {shop.jurusan ? ` · ${shop.jurusan}` : ""}
                </span>
              )}
              {shop.cod_area && (
                <span className="inline-flex items-center gap-1.5 text-sm text-text-secondary bg-border/30 px-3 py-1.5 rounded-full">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                    <circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.8" />
                  </svg>
                  COD {shop.cod_area}
                </span>
              )}
              {shop.instagram && (
                <ExternalChip href={`https://instagram.com/${shop.instagram}`}>
                  @{shop.instagram}
                </ExternalChip>
              )}
              {shop.tiktok_username && (
                <ExternalChip href={`https://tiktok.com/@${shop.tiktok_username}`}>
                  TikTok
                </ExternalChip>
              )}
              {shop.shopee_url && <ExternalChip href={shop.shopee_url}>Shopee</ExternalChip>}
              {shop.tokopedia_url && (
                <ExternalChip href={shop.tokopedia_url}>Tokopedia</ExternalChip>
              )}
              {shop.linktree_url && <ExternalChip href={shop.linktree_url}>Linktree</ExternalChip>}
            </div>
          )}

          {contactWa && (
            /* A buyer often just wants to ask something before committing to one
               listing, and the item pages are the only other way to reach the
               seller. Stays live when the shop is shut — the badge above already
               says so, and a message sent tonight is answered in the morning. */
            <div className="mt-4 max-w-xs">
              <WhatsAppButton
                wa={contactWa}
                sellerName={title}
                sellerId={shop.id}
                label="Hubungi Penjual"
              />
            </div>
          )}

          <div className="mt-4 sm:hidden">
            <ShareButton
              path={`/toko/${shop.slug}`}
              title={`${title} di UnLoved`}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-btn border border-border text-sm font-medium text-text-primary hover:bg-border/30 transition-colors min-h-[44px]"
            />
          </div>
        </div>
      </header>

      {!error &&
        activeCount > 0 &&
        blockOrder.map((key) => {
          if (key === "pengumuman") {
            if (!shop.announcement) return null;
            return (
              <p
                key={key}
                className="mb-6 bg-secondary/40 border border-border rounded-card p-4 text-text-primary"
              >
                {shop.announcement}
              </p>
            );
          }

          if (key === "unggulan") {
            if (featured.length === 0) return null;
            return (
              <section key={key} className="mb-8">
                <h2 className="font-heading text-xl font-semibold text-text-primary mb-4">
                  Barang Unggulan
                </h2>
                <ItemGrid items={featured} />
              </section>
            );
          }

          return (
            <div key={key}>
              {grouped.map((group) => (
                <section key={group.section.id} className="mb-8">
                  <h2 className="font-heading text-xl font-semibold text-text-primary mb-4">
                    {group.section.nama}
                  </h2>
                  <ItemGrid items={group.items} />
                </section>
              ))}
              {ungrouped.length > 0 && (
                <section className="mb-8">
                  <h2 className="font-heading text-xl font-semibold text-text-primary mb-4">
                    {grouped.length > 0 || featured.length > 0 ? "Lainnya" : "Barang yang dijual"}
                  </h2>
                  <ItemGrid items={ungrouped} />
                </section>
              )}
            </div>
          );
        })}

      {sold.length > 0 && (
        /* Kept out of the shelves above rather than mixed in: a buyer scanning
           the grid should not have to read a badge to tell what is still for
           sale. Capped at the most recent two dozen — this is a track record,
           not a second catalogue. */
        <section className="mb-8">
          <h2 className="font-heading text-xl font-semibold text-text-primary mb-4">
            Barang Terjual
          </h2>
          <ItemGrid items={sold} />
        </section>
      )}

      <ShopReviews
        reviews={(reviewRows as Review[]) ?? []}
        isOwner={viewer?.user?.id === shop.id}
      />

      {error ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-warning font-medium">
            Gagal memuat barang toko ini. Coba muat ulang halaman.
          </p>
        </div>
      ) : activeCount === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-border/30 flex items-center justify-center mb-4 text-text-secondary">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 8h16l-1.2 11a2 2 0 01-2 1.8H7.2a2 2 0 01-2-1.8L4 8zM9 8V6a3 3 0 016 0v2"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h3 className="font-heading text-xl">Rak toko masih kosong</h3>
          <p className="text-text-secondary max-w-sm mt-1">
            {title} belum memajang barang, atau semuanya sudah terjual.
          </p>
        </div>
      ) : null}
    </div>
  );
}

function ExternalChip({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="inline-flex items-center gap-1.5 text-sm text-primary-dark font-medium bg-border/30 hover:bg-border/50 px-3 py-1.5 rounded-full transition-colors min-h-[36px]"
    >
      {children}
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M14 5h5v5M19 5l-8 8M18 14v4a1 1 0 01-1 1H6a1 1 0 01-1-1V7a1 1 0 011-1h4"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  );
}

function ItemGrid({ items }: { items: Item[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </div>
  );
}
