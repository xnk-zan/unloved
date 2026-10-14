"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import BottomSheet from "@/components/bottom-sheet";
import FilterFields, {
  buildCatalogHref,
  countActive,
  EMPTY_DRAFT,
  readDraft,
  type Draft,
} from "@/components/filter-fields";
import { tapFeedback } from "@/lib/haptics";

/**
 * The phone/tablet filter. Choices are staged and applied together: routing on
 * each tap was fine with two filters, but with five it means a page load per
 * decision, and a price typed digit by digit would fire on every keystroke.
 * From lg up the sticky sidebar replaces this and applies instantly.
 */
export default function FilterSheet() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => readDraft(searchParams));

  const activeCount = countActive(readDraft(searchParams));

  function apply(next: Draft) {
    router.push(buildCatalogHref(searchParams, next));
    setOpen(false);
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          tapFeedback();
          // Start from what the URL actually holds, not from choices that were
          // half-typed and abandoned the last time the sheet was open.
          setDraft(readDraft(searchParams));
          setOpen(true);
        }}
        className="pressable inline-flex items-center gap-2 px-4 py-2.5 rounded-btn border border-border bg-surface text-sm font-medium text-text-primary min-h-[44px]"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 6h16M7 12h10M10 18h4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
        Filter
        {activeCount > 0 && (
          <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-primary text-on-primary text-[11px] font-bold">
            {activeCount}
          </span>
        )}
      </button>

      <BottomSheet open={open} onClose={() => setOpen(false)} title="Filter & Urutan">
        <FilterFields draft={draft} onChange={setDraft} idPrefix="sheet-" />

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              tapFeedback();
              setDraft(EMPTY_DRAFT);
              apply(EMPTY_DRAFT);
            }}
            className="pressable px-4 rounded-btn border border-border text-sm font-medium text-text-primary min-h-[44px]"
          >
            Atur Ulang
          </button>
          <button
            type="button"
            onClick={() => {
              tapFeedback();
              apply(draft);
            }}
            className="pressable flex-1 bg-primary hover:bg-primary-hover text-on-primary font-semibold rounded-btn text-sm min-h-[44px]"
          >
            Terapkan
          </button>
        </div>
      </BottomSheet>
    </div>
  );
}
