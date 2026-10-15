"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import FilterSidebar from "@/components/filter-sidebar";
import CategoryIcon from "@/components/category-icon";
import OtterMascot from "@/components/otter-mascot";
import { buildCatalogHref, readDraft } from "@/components/filter-fields";
import { KATEGORI_LIST, type Kategori } from "@/lib/types";
import { useFavorites } from "@/components/favorites-provider";

const rowClass =
  "flex items-center gap-3 min-h-10 px-3 rounded-btn text-sm transition-colors";
const idleClass = "text-text-primary hover:bg-secondary";
const activeClass = "bg-accent text-primary-dark font-semibold";

/**
 * Desktop left rail: where to go, what to browse, how to narrow it. It replaces
 * the header nav on the catalogue, the way a marketplace keeps navigation and
 * facets in one column beside the listings.
 */
export default function CatalogRail({
  counts,
  total,
}: {
  counts: Record<Kategori, number>;
  total: number;
}) {
  const searchParams = useSearchParams();
  const draft = readDraft(searchParams);
  const browsingAll = !draft.kategori;
  const savedCount = useFavorites().ids.size;

  return (
    <aside
      aria-label="Navigasi katalog"
      className="hidden lg:flex flex-col gap-6 sticky top-24 self-start max-h-[calc(100vh-7rem)] overflow-y-auto pr-3 -mr-3 pb-6 [scrollbar-width:thin] [scrollbar-color:var(--border)_transparent] [mask-image:linear-gradient(to_bottom,black_calc(100%-2rem),transparent)]"
    >
      <nav aria-label="Marketplace" className="flex flex-col gap-0.5">
        <Link
          href="/"
          aria-current={browsingAll && !searchParams.toString() ? "page" : undefined}
          className={`${rowClass} ${browsingAll && !searchParams.toString() ? activeClass : idleClass}`}
        >
          <CategoryIcon name="Semua" />
          <span className="flex-1">Jelajahi semua</span>
          <span className="text-xs tabular-nums text-text-secondary">{total}</span>
        </Link>
        <Link href="/disimpan" className={`${rowClass} ${idleClass}`}>
          <CategoryIcon name="Disimpan" />
          <span className="flex-1">Disimpan</span>
          {savedCount > 0 && (
            <span className="text-xs tabular-nums text-text-secondary">{savedCount}</span>
          )}
        </Link>
        <Link href="/dicari" className={`${rowClass} ${idleClass}`}>
          <CategoryIcon name="Dicari" />
          <span className="flex-1">Barang dicari</span>
        </Link>
        <Link href="/jual" className={`${rowClass} ${idleClass}`}>
          <CategoryIcon name="Jual" />
          <span className="flex-1">Jual barang</span>
        </Link>
      </nav>

      <section aria-labelledby="rail-kategori-heading" className="border-t border-border pt-4">
        <h2
          id="rail-kategori-heading"
          className="px-3 mb-2 text-sm font-semibold text-text-primary"
        >
          Kategori
        </h2>
        <ul className="flex flex-col gap-0.5">
          {KATEGORI_LIST.map((kategori) => {
            const active = draft.kategori === kategori;
            return (
              <li key={kategori}>
                <Link
                  href={buildCatalogHref(searchParams, {
                    ...draft,
                    kategori: active ? "" : kategori,
                  })}
                  scroll={false}
                  aria-current={active ? "page" : undefined}
                  className={`${rowClass} ${active ? activeClass : idleClass}`}
                >
                  <span
                    className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${
                      active ? "bg-surface" : "bg-secondary"
                    }`}
                  >
                    <CategoryIcon name={kategori} size={18} />
                  </span>
                  <span className="flex-1">{kategori}</span>
                  <span className="text-xs tabular-nums text-text-secondary">
                    {counts[kategori]}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="border-t border-border pt-4 px-3">
        <FilterSidebar />
      </div>

      <div className="mx-3 rounded-card bg-secondary p-4 flex flex-col items-start gap-3">
        <OtterMascot pose="box" size={64} />
        <div>
          <p className="text-sm font-semibold text-text-primary">Punya barang nganggur?</p>
          <p className="text-xs text-text-secondary mt-0.5">
            Pasang dalam semenit, deal langsung lewat WhatsApp.
          </p>
        </div>
        <Link
          href="/jual"
          className="pressable inline-flex items-center justify-center w-full bg-primary hover:bg-primary-hover text-on-primary text-sm font-semibold px-4 rounded-btn min-h-10 transition-colors"
        >
          Jual sekarang
        </Link>
      </div>
    </aside>
  );
}
