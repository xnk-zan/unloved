import Link from "next/link";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import FilterSidebar from "@/components/filter-sidebar";
import ActiveFilters from "@/components/active-filters";
import GuestHero, { HERO_COOKIE } from "@/components/guest-hero";
import CategoryTabs from "@/components/category-tabs";
import SortSelect from "@/components/sort-select";
import CatalogFeed from "@/components/catalog-feed";
import FilterSheet from "@/components/filter-sheet";
import PullToRefresh from "@/components/pull-to-refresh";
import { Item } from "@/lib/types";
import { catalogQuery, parseCatalogFilters, PAGE_SIZE } from "@/lib/catalog-query";
import OtterMascot from "@/components/otter-mascot";

export const revalidate = 60;

export const metadata: Metadata = { alternates: { canonical: "/" } };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function KatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const filters = parseCatalogFilters(sp);

  const supabase = await createClient();
  const [{ data: items, count, error }, { data: auth }, cookieStore] = await Promise.all([
    catalogQuery(supabase, filters, 0, PAGE_SIZE - 1),
    supabase.auth.getUser(),
    cookies(),
  ]);
  const showHero = !auth.user && cookieStore.get(HERO_COOKIE)?.value !== "1";

  return (
    <div className="container-wide py-8">
      {showHero && <GuestHero />}

      <div className="mb-6 flex items-start gap-4">
        <OtterMascot pose="wave" size={72} className="hidden sm:block lg:hidden shrink-0" />
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-semibold text-text-primary">
            Barang Preloved dari Mahasiswa Unsoed
          </h1>
          <p className="text-text-secondary mt-1 max-w-xl">
            Siklus baik antar-angkatan — hemat biaya kuliah, dukung karya PMW, kampus bebas limbah
            konsumtif.
          </p>
        </div>
      </div>

      <div className="lg:grid lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-10">
        <FilterSidebar />

        <div className="min-w-0">
          <div className="pb-4">
            <div className="sm:hidden flex items-center gap-2">
              <FilterSheet />
              <PullToRefresh />
            </div>
            <div className="hidden sm:flex lg:hidden flex-col gap-4">
              <CategoryTabs />
              <div className="flex items-center gap-2">
                <FilterSheet />
                <SortSelect />
              </div>
            </div>
            <div className="hidden lg:flex items-center justify-between gap-4">
              <p className="text-sm text-text-secondary" aria-live="polite">
                {error ? "" : `${count ?? items?.length ?? 0} barang`}
              </p>
              <SortSelect />
            </div>
            <ActiveFilters />
          </div>

          {error ? (
            <ErrorState message="Gagal memuat katalog. Coba muat ulang halaman." />
          ) : !items || items.length === 0 ? (
            <EmptyState />
          ) : (
            <CatalogFeed
              initialItems={items as Item[]}
              total={count ?? items.length}
              filters={filters}
              sidebar
            />
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 rounded-full bg-border/30 flex items-center justify-center text-text-secondary mb-4">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M3.5 7.5l8.5-4 8.5 4v9l-8.5 4-8.5-4v-9zM3.5 7.5l8.5 4 8.5-4M12 11.5V20"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <h4 className="font-heading text-xl">Belum ada barang di kategori ini</h4>
      <p className="text-text-secondary max-w-sm mt-1">
        Coba lihat kategori lain, atau jadilah mahasiswa pertama yang menjual barang ini di UnLoved!
      </p>
      <Link
        href="/jual"
        className="mt-6 inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-on-primary font-semibold px-5 py-3 rounded-btn transition-colors min-h-[44px]"
      >
        Jual Barang
      </Link>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <p className="text-warning font-medium">{message}</p>
    </div>
  );
}
