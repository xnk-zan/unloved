"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import FilterFields, {
  buildCatalogHref,
  countActive,
  EMPTY_DRAFT,
  readDraft,
  type Draft,
} from "@/components/filter-fields";

const PRICE_DEBOUNCE_MS = 600;

/**
 * Desktop filter, rendered inside the catalogue rail: always visible, and every
 * choice applies at once. Chips route immediately; the price boxes wait until
 * typing pauses so a number entered digit by digit costs one navigation, not five.
 */
export default function FilterSidebar() {
  const searchParams = useSearchParams();
  const fromUrl = readDraft(searchParams);
  // Re-keyed on the URL's price so "Atur ulang" or a removed chip clears the
  // boxes instead of leaving stale digits behind.
  return <SidebarBody key={`${fromUrl.hargaMin}-${fromUrl.hargaMax}`} />;
}

function SidebarBody() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlDraft = readDraft(searchParams);
  const [price, setPrice] = useState({ min: urlDraft.hargaMin, max: urlDraft.hargaMax });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const draft: Draft = { ...urlDraft, hargaMin: price.min, hargaMax: price.max };
  // Category is owned by the rail's own list, so it is not a "filter" to reset here.
  const activeCount = countActive({ ...draft, kategori: "", sort: "terbaru" });

  function go(next: Draft) {
    router.push(buildCatalogHref(searchParams, next), { scroll: false });
  }

  function handleChange(next: Draft) {
    const priceChanged = next.hargaMin !== draft.hargaMin || next.hargaMax !== draft.hargaMax;
    if (timer.current) clearTimeout(timer.current);

    if (priceChanged) {
      setPrice({ min: next.hargaMin, max: next.hargaMax });
      timer.current = setTimeout(() => go(next), PRICE_DEBOUNCE_MS);
    } else {
      go(next);
    }
  }

  return (
    <section aria-labelledby="rail-filter-heading">
      <div className="flex items-center justify-between mb-3">
        <h2 id="rail-filter-heading" className="text-sm font-semibold text-text-primary">
          Filter
        </h2>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={() => {
              if (timer.current) clearTimeout(timer.current);
              go({ ...EMPTY_DRAFT, kategori: urlDraft.kategori, sort: urlDraft.sort });
            }}
            className="text-sm font-medium text-primary-dark hover:underline underline-offset-4 min-h-[44px]"
          >
            Atur ulang
          </button>
        )}
      </div>
      <FilterFields
        draft={draft}
        onChange={handleChange}
        includeSort={false}
        includeKategori={false}
        idPrefix="side-"
      />
    </section>
  );
}
