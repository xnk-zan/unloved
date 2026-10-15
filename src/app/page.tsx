import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import CatalogRail from "@/components/catalog-rail";
import ActiveFilters from "@/components/active-filters";
import CategoryTabs from "@/components/category-tabs";
import CategoryIcon from "@/components/category-icon";
import SortSelect from "@/components/sort-select";
import CatalogFeed from "@/components/catalog-feed";
import FilterSheet from "@/components/filter-sheet";
import PullToRefresh from "@/components/pull-to-refresh";
import ItemRow from "@/components/item-row";
import ItemCard from "@/components/item-card";
import RequestCard from "@/components/request-card";
import RetryButton from "@/components/retry-button";
import OtterMascot from "@/components/otter-mascot";
import ShopHitRow, { type ShopHit } from "@/components/shop-hit-row";
import RecentlyViewedRow from "@/components/recently-viewed-row";
import { Item, KATEGORI_LIST, type Kategori } from "@/lib/types";
import {
  catalogQuery,
  openRequestsQuery,
  parseCatalogFilters,
  recentlySoldQuery,
  shopHitsQuery,
  PAGE_SIZE,
  type CatalogFilters,
} from "@/lib/catalog-query";

export const revalidate = 60;

export const metadata: Metadata = { alternates: { canonical: "/" } };

const SHELF_SIZE = 8;

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

/** True when nothing narrows the catalogue, which is when the home shelves show. */
function isBrowsing(filters: CatalogFilters) {
  const { sort, ...narrowing } = filters;
  return sort === "terbaru" && Object.values(narrowing).every((value) => value === "" || value === undefined);
}

function resultsHeading(filters: CatalogFilters) {
  if (filters.q) return `Hasil untuk “${filters.q}”`;
  if (filters.kategori) return filters.kategori;
  return "Hasil filter";
}

export default async function KatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const filters = parseCatalogFilters(sp);
  const browsing = isBrowsing(filters);

  const supabase = await createClient();
  // One query per category does double duty: its exact count feeds the rail,
  // its first rows fill that category's shelf. Shelves and their extra queries
  // only exist while browsing.
  const [feed, perKategori, sold, requests, popular, shopHits] = await Promise.all([
    catalogQuery(supabase, filters, 0, PAGE_SIZE - 1),
    Promise.all(
      KATEGORI_LIST.map((kategori) =>
        catalogQuery(supabase, { kategori, sort: "terbaru" }, 0, browsing ? SHELF_SIZE - 1 : 0)
      )
    ),
    browsing ? recentlySoldQuery(supabase, SHELF_SIZE) : null,
    browsing ? openRequestsQuery(supabase, SHELF_SIZE) : null,
    browsing ? catalogQuery(supabase, { sort: "populer" }, 0, SHELF_SIZE - 1) : null,
    filters.q ? shopHitsQuery(supabase, filters.q, 6) : null,
  ]);
  const shops = (shopHits?.data as ShopHit[] | null | undefined) ?? [];
  // Zero views is not "most viewed"; before anyone has looked, the shelf waits.
  const popularItems = ((popular?.data as Item[] | null | undefined) ?? []).filter(
    (item) => (item.view_count ?? 0) > 0
  );

  const { data: items, count, error } = feed;
  const counts = Object.fromEntries(
    KATEGORI_LIST.map((kategori, i) => [kategori, perKategori[i].count ?? 0])
  ) as Record<Kategori, number>;
  const totalAvailable = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const resultCount = count ?? items?.length ?? 0;

  return (
    <div className="container-wide py-6 lg:py-8">
      {/* Phone and tablet keep their own header and controls; desktop moves
          navigation and facets into the rail. */}
      <div className="lg:hidden mb-6 flex items-start gap-4">
        <OtterMascot pose="wave" size={72} className="hidden sm:block shrink-0" />
        <div>
          <h1 className="text-2xl md:text-[28px] font-semibold text-text-primary">
            {filters.q ? `Hasil untuk “${filters.q}”` : "Barang Preloved dari Mahasiswa Unsoed"}
          </h1>
          {filters.q ? (
            <p className="text-text-secondary mt-1">{error ? "" : `${resultCount} barang`}</p>
          ) : (
            <p className="text-text-secondary mt-1 max-w-xl">
              Siklus baik antar-angkatan — hemat biaya kuliah, dukung karya PMW, kampus bebas
              limbah konsumtif.
            </p>
          )}
        </div>
      </div>

      <div className="lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-10 xl:gap-12">
        <CatalogRail counts={counts} total={totalAvailable} />

        <div className="min-w-0">
          <div className="lg:hidden pb-4">
            <div className="sm:hidden flex items-center gap-2">
              <FilterSheet />
              <PullToRefresh />
            </div>
            <div className="hidden sm:flex flex-col gap-4">
              <CategoryTabs />
              <div className="flex items-center gap-2">
                <FilterSheet />
                <SortSelect />
              </div>
            </div>
          </div>

          <div className="hidden lg:block mb-6">
            <div className="flex items-end justify-between gap-6">
              <div className="min-w-0">
                <h1 className="text-[28px] font-semibold text-text-primary truncate">
                  {browsing ? "Jelajahi barang preloved" : resultsHeading(filters)}
                </h1>
                <p className="text-sm text-text-secondary mt-1" aria-live="polite">
                  {error
                    ? ""
                    : browsing
                      ? `${resultCount} barang dari mahasiswa Unsoed, deal langsung via WhatsApp`
                      : `${resultCount} barang`}
                </p>
              </div>
              <SortSelect />
            </div>
            <ActiveFilters />
          </div>

          {shops.length > 0 && (
            <section aria-labelledby="shop-hits-heading" className="mb-8">
              <h2 id="shop-hits-heading" className="text-lg font-semibold text-text-primary mb-3">
                Toko ({shops.length})
              </h2>
              <ul className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2">
                {shops.map((shop) => (
                  <li key={shop.id}>
                    <ShopHitRow shop={shop} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {browsing && !error && (
            <div className="hidden lg:flex flex-col gap-12 mb-12">
              <RecentlyViewedRow />

              {popularItems.length > 0 && (
                <ItemRow
                  title="Paling dilihat"
                  icon={<OtterMascot pose="megaphone" size={40} />}
                  href="/?sort=populer"
                >
                  {popularItems.map((item) => (
                    <ItemCard key={item.id} item={item} />
                  ))}
                </ItemRow>
              )}

              {requests?.data && requests.data.length > 0 && (
                <ItemRow
                  title="Ada yang lagi nyari"
                  icon={<CategoryIcon name="Dicari" size={22} className="text-primary-dark" />}
                  href="/dicari"
                >
                  {(requests.data as Item[]).map((request) => (
                    <RequestCard key={request.id} request={request} />
                  ))}
                </ItemRow>
              )}

              {KATEGORI_LIST.map((kategori, i) => {
                const shelf = (perKategori[i].data as Item[] | null) ?? [];
                if (shelf.length === 0) return null;
                return (
                  <ItemRow
                    key={kategori}
                    title={kategori}
                    icon={
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-secondary text-text-primary">
                        <CategoryIcon name={kategori} size={18} />
                      </span>
                    }
                    href={`/?kategori=${encodeURIComponent(kategori)}`}
                  >
                    {shelf.map((item) => (
                      <ItemCard key={item.id} item={item} />
                    ))}
                  </ItemRow>
                );
              })}

              {sold?.data && sold.data.length > 0 && (
                <ItemRow
                  title="Baru terjual"
                  icon={<OtterMascot pose="sign" size={40} />}
                >
                  {(sold.data as Item[]).map((item) => (
                    <ItemCard key={item.id} item={item} />
                  ))}
                </ItemRow>
              )}
            </div>
          )}

          {browsing && !error && items && items.length > 0 && (
            <div className="hidden lg:flex items-center gap-3 mb-4">
              <OtterMascot pose="megaphone" size={40} />
              <h2 className="text-xl font-semibold text-text-primary">Baru masuk</h2>
            </div>
          )}

          {error ? (
            <ErrorState />
          ) : !items || items.length === 0 ? (
            <EmptyState filtered={!browsing} searched={Boolean(filters.q)} />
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

function EmptyState({ filtered, searched }: { filtered: boolean; searched: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <OtterMascot pose="search" size={160} className="mb-4" />
      <h2 className="text-xl font-semibold text-text-primary">
        {filtered ? "Belum ada barang yang cocok" : "Katalog masih kosong"}
      </h2>
      <p className="text-text-secondary max-w-sm mt-1">
        {filtered
          ? "Coba longgarkan filternya, atau jadilah mahasiswa pertama yang menjual barang ini di UnLoved!"
          : "Jadilah mahasiswa pertama yang memajang barang di UnLoved!"}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {filtered && (
          <Link
            href="/"
            className="inline-flex items-center justify-center px-5 rounded-btn border border-border bg-surface text-sm font-semibold text-text-primary hover:bg-secondary transition-colors min-h-[44px]"
          >
            Atur ulang filter
          </Link>
        )}
        {/* Nobody selling it yet: asking for it is the useful next step. */}
        <Link
          href={searched ? "/dicari/baru" : "/jual"}
          className="inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-on-primary text-sm font-semibold px-5 rounded-btn transition-colors min-h-[44px]"
        >
          {searched ? "Pasang Permintaan" : "Jual Barang"}
        </Link>
      </div>
    </div>
  );
}

function ErrorState() {
  return (
    <div role="alert" className="flex flex-col items-center justify-center py-20 text-center">
      <OtterMascot pose="lying" size={120} className="mb-4 rounded-card" />
      <h2 className="text-xl font-semibold text-text-primary">Katalog gagal dimuat</h2>
      <p className="text-text-secondary max-w-sm mt-1">
        Sepertinya koneksi ke server sedang bermasalah. Coba sekali lagi.
      </p>
      <RetryButton />
    </div>
  );
}
