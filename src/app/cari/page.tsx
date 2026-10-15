import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import SearchBar from "@/components/search-bar";
import OtterMascot from "@/components/otter-mascot";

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

/**
 * The phone's search tab: a field, recent searches and suggestions. Results
 * live in one place, the catalogue, so a query here (or an old shared
 * /cari?q= link) goes there with its filters and sorting.
 */
export default async function CariPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  if (q) redirect(`/?q=${encodeURIComponent(q)}`);

  return (
    <div className="container-wide py-6">
      <h1 className="text-2xl font-semibold text-text-primary mb-4">Cari Barang</h1>

      <div className="mb-6">
        <Suspense fallback={<div className="h-11 skeleton rounded-btn" />}>
          <SearchBar autoFocus />
        </Suspense>
      </div>

      <div className="flex flex-col items-center text-center py-12">
        <OtterMascot pose="search" size={160} className="mb-4" />
        <p className="text-text-secondary max-w-xs">
          Ketik nama barang, toko, atau penjual yang kamu cari, lalu tekan Enter.
        </p>
      </div>
    </div>
  );
}
