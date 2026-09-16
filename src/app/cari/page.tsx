import { Suspense } from "react";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { jakartaToday } from "@/lib/shop-hours";
import SearchBar from "@/components/search-bar";
import ItemCard from "@/components/item-card";
import type { Item } from "@/lib/types";

export const metadata: Metadata = { title: "Cari Barang" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function CariPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  let items: Item[] = [];
  let failed = false;

  if (q) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("items")
      .select("*, profiles!inner(id, nama, email_verified_at, vacation_until)")
      .eq("status", "tersedia")
      .or(`vacation_until.is.null,vacation_until.lt.${jakartaToday()}`, {
        referencedTable: "profiles",
      })
      .ilike("nama_barang", `%${q}%`)
      .order("created_at", { ascending: false })
      .limit(40);

    failed = Boolean(error);
    items = (data as Item[]) ?? [];
  }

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
          Ketik nama barang yang kamu cari, lalu tekan Enter.
        </p>
      ) : failed ? (
        <p role="alert" className="text-warning font-medium text-center py-16">
          Gagal memuat hasil. Coba lagi sebentar.
        </p>
      ) : items.length === 0 ? (
        <div className="text-center py-16">
          <p className="font-heading text-xl">Tidak ada yang cocok</p>
          <p className="text-text-secondary mt-1">
            Belum ada barang bernama &ldquo;{q}&rdquo;. Coba kata lain yang lebih umum.
          </p>
        </div>
      ) : (
        <>
          <p className="text-text-secondary text-sm mb-4">
            {items.length} barang cocok dengan &ldquo;{q}&rdquo;
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
