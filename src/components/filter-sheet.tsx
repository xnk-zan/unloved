"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import BottomSheet from "@/components/bottom-sheet";
import { tapFeedback } from "@/lib/haptics";
import {
  FAKULTAS_LIST,
  KABUPATEN_LIST,
  KATEGORI_LIST,
  KONDISI_LIST,
  TAG_GROUPS,
} from "@/lib/types";

const SORTS = [
  { value: "terbaru", label: "Terbaru" },
  { value: "harga-rendah", label: "Harga Terendah" },
  { value: "harga-tinggi", label: "Harga Tertinggi" },
] as const;

type Draft = {
  kategori: string;
  kondisi: string;
  tag: string;
  kabupaten: string;
  fakultas: string;
  hargaMin: string;
  hargaMax: string;
  sort: string;
};

function readDraft(params: URLSearchParams): Draft {
  return {
    kategori: params.get("kategori") ?? "",
    kondisi: params.get("kondisi") ?? "",
    tag: params.get("tag") ?? "",
    kabupaten: params.get("kabupaten") ?? "",
    fakultas: params.get("fakultas") ?? "",
    hargaMin: params.get("hargaMin") ?? "",
    hargaMax: params.get("hargaMax") ?? "",
    sort: params.get("sort") ?? "terbaru",
  };
}

function countActive(draft: Draft) {
  return (
    (draft.kategori ? 1 : 0) +
    (draft.kondisi ? 1 : 0) +
    (draft.tag ? 1 : 0) +
    (draft.kabupaten ? 1 : 0) +
    (draft.fakultas ? 1 : 0) +
    (draft.hargaMin || draft.hargaMax ? 1 : 0) +
    (draft.sort !== "terbaru" ? 1 : 0)
  );
}

/**
 * Holds every catalogue filter, on phones and on desktop alike. The category
 * pills and the sort dropdown stay in the desktop toolbar as shortcuts, but
 * price and condition only live here — putting five controls above the fold
 * would cost more than the button does.
 *
 * Choices are staged and applied together. Routing on each tap was fine with
 * two filters; with five it means a page load per decision, and a price typed
 * digit by digit would fire on every keystroke.
 */
export default function FilterSheet() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => readDraft(searchParams));

  const activeCount = countActive(readDraft(searchParams));

  function apply(next: Draft) {
    const params = new URLSearchParams(searchParams.toString());
    const set = (key: string, value: string, blank = "") => {
      if (value && value !== blank) params.set(key, value);
      else params.delete(key);
    };

    set("kategori", next.kategori);
    set("kondisi", next.kondisi);
    set("tag", next.tag);
    set("kabupaten", next.kabupaten);
    set("fakultas", next.fakultas);
    set("hargaMin", next.hargaMin);
    set("hargaMax", next.hargaMax);
    set("sort", next.sort, "terbaru");
    params.delete("page");

    router.push(`/?${params.toString()}`);
    setOpen(false);
  }

  const emptyDraft: Draft = {
    kategori: "",
    kondisi: "",
    tag: "",
    kabupaten: "",
    fakultas: "",
    hargaMin: "",
    hargaMax: "",
    sort: "terbaru",
  };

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
        <fieldset className="mb-5">
          <legend className="text-sm text-text-secondary mb-2">Kategori</legend>
          <div className="flex flex-wrap gap-2">
            <FilterChip
              label="Semua"
              active={draft.kategori === ""}
              onClick={() => setDraft({ ...draft, kategori: "" })}
            />
            {KATEGORI_LIST.map((kat) => (
              <FilterChip
                key={kat}
                label={kat}
                active={draft.kategori === kat}
                onClick={() => setDraft({ ...draft, kategori: kat })}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className="mb-5">
          <legend className="text-sm text-text-secondary mb-2">Kondisi</legend>
          <div className="flex flex-wrap gap-2">
            <FilterChip
              label="Semua"
              active={draft.kondisi === ""}
              onClick={() => setDraft({ ...draft, kondisi: "" })}
            />
            {KONDISI_LIST.map((kon) => (
              <FilterChip
                key={kon}
                label={kon}
                active={draft.kondisi === kon}
                onClick={() => setDraft({ ...draft, kondisi: kon })}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className="mb-5">
          <legend className="text-sm text-text-secondary mb-2">Lokasi penjual</legend>
          <div className="flex flex-wrap gap-2">
            <FilterChip
              label="Semua"
              active={draft.kabupaten === ""}
              onClick={() => setDraft({ ...draft, kabupaten: "" })}
            />
            {KABUPATEN_LIST.map((kab) => (
              <FilterChip
                key={kab}
                label={kab}
                active={draft.kabupaten === kab}
                onClick={() => setDraft({ ...draft, kabupaten: kab })}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className="mb-5">
          <legend className="text-sm text-text-secondary mb-2">Fakultas penjual</legend>
          <div className="flex flex-wrap gap-2">
            <FilterChip
              label="Semua"
              active={draft.fakultas === ""}
              onClick={() => setDraft({ ...draft, fakultas: "" })}
            />
            {FAKULTAS_LIST.map((fak) => (
              <FilterChip
                key={fak}
                label={fak}
                active={draft.fakultas === fak}
                onClick={() => setDraft({ ...draft, fakultas: fak })}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className="mb-5">
          <legend className="text-sm text-text-secondary mb-2">Tag</legend>
          <div className="flex flex-wrap gap-2">
            <FilterChip
              label="Semua"
              active={draft.tag === ""}
              onClick={() => setDraft({ ...draft, tag: "" })}
            />
            {TAG_GROUPS.flatMap((group) => group.tags).map((tag) => (
              <FilterChip
                key={tag}
                label={tag}
                active={draft.tag === tag}
                onClick={() => setDraft({ ...draft, tag })}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className="mb-5">
          <legend className="text-sm text-text-secondary mb-2">Harga (Rp)</legend>
          <div className="flex items-center gap-2">
            <PriceInput
              id="harga-min"
              label="Harga minimum"
              placeholder="Min"
              value={draft.hargaMin}
              onChange={(hargaMin) => setDraft({ ...draft, hargaMin })}
            />
            <span aria-hidden="true" className="text-text-secondary">
              –
            </span>
            <PriceInput
              id="harga-max"
              label="Harga maksimum"
              placeholder="Maks"
              value={draft.hargaMax}
              onChange={(hargaMax) => setDraft({ ...draft, hargaMax })}
            />
          </div>
        </fieldset>

        <fieldset className="mb-6">
          <legend className="text-sm text-text-secondary mb-2">Urutkan</legend>
          <div className="flex flex-col gap-2">
            {SORTS.map((s) => (
              <FilterChip
                key={s.value}
                label={s.label}
                active={draft.sort === s.value}
                full
                onClick={() => setDraft({ ...draft, sort: s.value })}
              />
            ))}
          </div>
        </fieldset>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              tapFeedback();
              setDraft(emptyDraft);
              apply(emptyDraft);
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

function PriceInput({
  id,
  label,
  placeholder,
  value,
  onChange,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        step={1000}
        placeholder={placeholder}
        value={value}
        // Digits only: a pasted "Rp 50.000" would otherwise reach the query as
        // a value the price columns cannot compare against.
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
        className="w-full border border-border rounded-btn px-3 py-2.5 text-sm bg-surface text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 min-h-[44px]"
      />
    </>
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
