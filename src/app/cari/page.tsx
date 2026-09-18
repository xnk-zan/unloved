import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { itemSearchFilter, shopSearchFilter } from "@/lib/catalog-query";
import { sellerLabel } from "@/lib/format";
import { shopStatus } from "@/lib/shop-hours";
import SearchBar from "@/components/search-bar";
import ItemCard from "@/components/item-card";
import ShopStatusBadge from "@/components/shop-status-badge";
import VerifiedBadge from "@/components/verified-badge";
import OtterMascot from "@/components/otter-mascot";
import type { Item, Profile } from "@/lib/types";

const DESCRIPTION =
  "Cari barang preloved, second, atau toko mahasiswa Unsoed di barkas UnLoved.";

export const metadata: Metadata = {
  title: "Cari Barang",
  description: DESCRIPTION,
  alternates: { canonical: "/cari" },
  openGraph: { title: "Cari Barang", description: DESCRIPTION, url: "/cari", type: "website" },
  twitter: { card: "summary_large_image", title: "Cari Barang", description: DESCRIPTION },
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

type ShopHit = Pick<
  Profile,
  "id" | "nama" | "slug" | "shop_name" | "avatar_url" | "email_verified_at"
> &
  Partial<Pick<Profile, "opening_hours" | "vacation_until">>;

export default async function CariPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  let items: Item[] = [];
  let shops: ShopHit[] = [];
  let failed = false;

  if (q) {
    const supabase = await createClient();

    // Searching shops alongside items is what makes a query like "UNSOED" or a
    // seller's name useful — matching the item name alone would find nothing.
    const [itemResult, shopResult] = await Promise.all([
      supabase
        .from("items")
        .select(
          "*, profiles!inner(id, nama, shop_name, email_verified_at, vacation_until, opening_hours)"
        )
        .eq("status", "tersedia")
        .eq("kind", "jual")
        .or(itemSearchFilter(q))
        .order("created_at", { ascending: false })
        .limit(40),
      supabase
        .from("profiles")
        .select(
          "id, nama, slug, shop_name, avatar_url, email_verified_at, opening_hours, vacation_until"
        )
        .eq("is_suspended", false)
        .or(shopSearchFilter(q))
        .limit(6),
    ]);

    failed = Boolean(itemResult.error);
    items = (itemResult.data as Item[]) ?? [];
    shops = (shopResult.data as ShopHit[]) ?? [];
  }

  const nothingFound = items.length === 0 && shops.length === 0;

  return (
    <div className="max-w-[1200px] mx-auto w-full px-4 md:px-6 lg:px-10 py-6">
      <h1 className="font-heading text-2xl font-semibold text-text-primary mb-4">Cari Barang</h1>

      <div className="mb-6">
        <Suspense fallback={<div className="h-11 skeleton rounded-btn" />}>
          <SearchBar target="/cari" autoFocus />
        </Suspense>
      </div>

      {!q ? (
        <p className="text-text-secondary text-center py-16">
          Ketik nama barang, toko, atau penjual yang kamu cari, lalu tekan Enter.
        </p>
      ) : failed ? (
        <p role="alert" className="text-warning font-medium text-center py-16">
          Gagal memuat hasil. Coba lagi sebentar.
        </p>
      ) : nothingFound ? (
        <div className="text-center py-16">
          <OtterMascot pose="search" size={96} className="mx-auto mb-4" />
          <p className="font-heading text-xl">Tidak ada yang cocok</p>
          <p className="text-text-secondary mt-1">
            Belum ada barang atau toko bernama &ldquo;{q}&rdquo;. Coba kata lain yang lebih umum.
          </p>
          <Link
            href="/dicari/baru"
            className="mt-6 inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-on-primary font-semibold px-5 py-3 rounded-btn transition-colors min-h-[44px]"
          >
            Pasang Permintaan
          </Link>
        </div>
      ) : (
        <>
          {shops.length > 0 && (
            <section className="mb-8">
              <h2 className="font-heading text-lg font-semibold text-text-primary mb-3">
                Toko ({shops.length})
              </h2>
              <ul className="flex flex-col gap-2">
                {shops.map((shop) => (
                  <li key={shop.id}>
                    <ShopHitRow shop={shop} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {items.length > 0 && (
            <section>
              <h2 className="font-heading text-lg font-semibold text-text-primary mb-3">
                Barang ({items.length})
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
                {items.map((item) => (
                  <ItemCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function ShopHitRow({ shop }: { shop: ShopHit }) {
  const title = sellerLabel(shop);

  return (
    <Link
      href={`/toko/${shop.slug}`}
      className="pressable flex items-center gap-3 p-3 rounded-card border border-border bg-surface hover:shadow-soft transition-shadow min-h-[44px]"
    >
      <span className="relative w-11 h-11 rounded-full overflow-hidden bg-border/40 shrink-0">
        {shop.avatar_url ? (
          <Image src={shop.avatar_url} alt="" fill sizes="44px" className="object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center font-heading text-lg text-text-secondary">
            {title.charAt(0).toUpperCase()}
          </span>
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 min-w-0">
          <span className="truncate font-medium text-text-primary">{title}</span>
          {shop.email_verified_at && <VerifiedBadge />}
        </span>
        {shop.shop_name?.trim() && (
          <span className="block truncate text-xs text-text-secondary">oleh {shop.nama}</span>
        )}
      </span>

      <ShopStatusBadge status={shopStatus(shop)} />
    </Link>
  );
}
