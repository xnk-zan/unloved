"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import BottomSheet from "@/components/bottom-sheet";
import { tapFeedback } from "@/lib/haptics";
import { KATEGORI_LIST } from "@/lib/types";

const SORTS = [
  { value: "terbaru", label: "Terbaru" },
  { value: "harga-rendah", label: "Harga Terendah" },
  { value: "harga-tinggi", label: "Harga Tertinggi" },
] as const;

/**
 * Phone-only. The category pills and sort dropdown stay as they are on desktop;
 * here they would eat two rows above the fold, so they move behind one button.
 */
export default function FilterSheet() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const kategori = searchParams.get("kategori") ?? "";
  const sort = searchParams.get("sort") ?? "terbaru";
  const activeCount = (kategori ? 1 : 0) + (sort !== "terbaru" ? 1 : 0);

  function apply(nextKategori: string, nextSort: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (nextKategori) params.set("kategori", nextKategori);
    else params.delete("kategori");
    if (nextSort !== "terbaru") params.set("sort", nextSort);
    else params.delete("sort");
    router.push(`/?${params.toString()}`);
  }

  return (
    <div className="sm:hidden">
      <button
        type="button"
        onClick={() => {
          tapFeedback();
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
        <fieldset className="mb-5">
          <legend className="text-sm text-text-secondary mb-2">Kategori</legend>
          <div className="flex flex-wrap gap-2">
            <FilterChip
              label="Semua"
              active={kategori === ""}
              onClick={() => {
                apply("", sort);
                setOpen(false);
              }}
            />
            {KATEGORI_LIST.map((kat) => (
              <FilterChip
                key={kat}
                label={kat}
                active={kategori === kat}
                onClick={() => {
                  apply(kat, sort);
                  setOpen(false);
                }}
              />
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm text-text-secondary mb-2">Urutkan</legend>
          <div className="flex flex-col gap-2">
            {SORTS.map((s) => (
              <FilterChip
                key={s.value}
                label={s.label}
                active={sort === s.value}
                full
                onClick={() => {
                  apply(kategori, s.value);
                  setOpen(false);
                }}
              />
            ))}
          </div>
        </fieldset>
      </BottomSheet>
    </div>
  );
}

function FilterChip({
  label,
  active,
  full,
  onClick,
}: {
  label: string;
  active: boolean;
  full?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        tapFeedback();
        onClick();
      }}
      aria-pressed={active}
      className={`pressable min-h-[44px] px-4 rounded-btn text-sm font-semibold border transition-colors ${
        full ? "w-full text-left" : ""
      } ${
        active
          ? "bg-secondary border-primary-dark text-text-primary"
          : "bg-surface border-border text-text-secondary"
      }`}
    >
      {label}
    </button>
  );
}
