"use client";

import { tapFeedback } from "@/lib/haptics";
import {
  FAKULTAS_LIST,
  KABUPATEN_LIST,
  KATEGORI_LIST,
  KONDISI_LIST,
  TAG_GROUPS,
} from "@/lib/types";

export const SORTS = [
  { value: "terbaru", label: "Terbaru" },
  { value: "populer", label: "Paling dilihat" },
  { value: "harga-rendah", label: "Harga Terendah" },
  { value: "harga-tinggi", label: "Harga Tertinggi" },
] as const;

export type Draft = {
  kategori: string;
  kondisi: string;
  tag: string;
  kabupaten: string;
  fakultas: string;
  hargaMin: string;
  hargaMax: string;
  sort: string;
};

export const EMPTY_DRAFT: Draft = {
  kategori: "",
  kondisi: "",
  tag: "",
  kabupaten: "",
  fakultas: "",
  hargaMin: "",
  hargaMax: "",
  sort: "terbaru",
};

export function readDraft(params: URLSearchParams): Draft {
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

export function countActive(draft: Draft) {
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

/** Folds a draft into the current URL's params, keeping unrelated ones (like q). */
export function buildCatalogHref(current: URLSearchParams, next: Draft) {
  const params = new URLSearchParams(current.toString());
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

  return `/?${params.toString()}`;
}

/** Every filter group, shared by the phone sheet and the desktop sidebar. */
export default function FilterFields({
  draft,
  onChange,
  includeSort = true,
  includeKategori = true,
  idPrefix = "",
}: {
  draft: Draft;
  onChange: (next: Draft) => void;
  includeSort?: boolean;
  /** The desktop rail lists categories itself, with icons and counts. */
  includeKategori?: boolean;
  /** Keeps input ids unique when the sheet and sidebar are both in the DOM. */
  idPrefix?: string;
}) {
  function pick<K extends keyof Draft>(key: K, value: Draft[K]) {
    onChange({ ...draft, [key]: value });
  }

  return (
    <>
      {includeKategori && (
        <Group legend="Kategori" value={draft.kategori} options={KATEGORI_LIST} onPick={(v) => pick("kategori", v)} />
      )}
      <Group legend="Kondisi" value={draft.kondisi} options={KONDISI_LIST} onPick={(v) => pick("kondisi", v)} />
      {/* Long lists fold away in the rail, where everything shares one column;
          a group with a choice in it starts open so the choice stays visible. */}
      <Group
        legend="Fakultas penjual"
        value={draft.fakultas}
        options={FAKULTAS_LIST}
        onPick={(v) => pick("fakultas", v)}
        collapsible={!includeKategori}
      />
      <Group
        legend="Lokasi penjual"
        value={draft.kabupaten}
        options={KABUPATEN_LIST}
        onPick={(v) => pick("kabupaten", v)}
        collapsible={!includeKategori}
      />
      <Group
        legend="Tag"
        value={draft.tag}
        options={TAG_GROUPS.flatMap((group) => group.tags)}
        onPick={(v) => pick("tag", v)}
        collapsible={!includeKategori}
      />

      <fieldset className="mb-5">
        <legend className="text-sm text-text-secondary mb-2">Harga (Rp)</legend>
        <div className="flex items-center gap-2">
          <PriceInput
            id={`${idPrefix}harga-min`}
            label="Harga minimum"
            placeholder="Min"
            value={draft.hargaMin}
            onChange={(v) => pick("hargaMin", v)}
          />
          <span aria-hidden="true" className="text-text-secondary">
            –
          </span>
          <PriceInput
            id={`${idPrefix}harga-max`}
            label="Harga maksimum"
            placeholder="Maks"
            value={draft.hargaMax}
            onChange={(v) => pick("hargaMax", v)}
          />
        </div>
      </fieldset>

      {includeSort && (
        <fieldset className="mb-6">
          <legend className="text-sm text-text-secondary mb-2">Urutkan</legend>
          <div className="flex flex-col gap-2">
            {SORTS.map((s) => (
              <FilterChip
                key={s.value}
                label={s.label}
                active={draft.sort === s.value}
                full
                onClick={() => pick("sort", s.value)}
              />
            ))}
          </div>
        </fieldset>
      )}
    </>
  );
}

function Group({
  legend,
  value,
  options,
  onPick,
  collapsible = false,
}: {
  legend: string;
  value: string;
  options: readonly string[];
  onPick: (value: string) => void;
  collapsible?: boolean;
}) {
  const chips = (
    <div className="flex flex-wrap gap-2">
      <FilterChip label="Semua" active={value === ""} onClick={() => onPick("")} />
      {options.map((option) => (
        <FilterChip
          key={option}
          label={option}
          active={value === option}
          onClick={() => onPick(option)}
        />
      ))}
    </div>
  );

  if (collapsible) {
    return (
      <details open={value !== ""} className="group/details mb-4 border-t border-border pt-3">
        <summary className="flex items-center justify-between cursor-pointer list-none min-h-9 text-sm text-text-secondary hover:text-text-primary [&::-webkit-details-marker]:hidden">
          <span>
            {legend}
            {value && <span className="ml-1.5 font-medium text-primary-dark">· {value}</span>}
          </span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
            className="transition-transform group-open/details:rotate-180"
          >
            <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <fieldset className="mt-2">
          <legend className="sr-only">{legend}</legend>
          {chips}
        </fieldset>
      </details>
    );
  }

  return (
    <fieldset className="mb-5">
      <legend className="text-sm text-text-secondary mb-2">{legend}</legend>
      {chips}
    </fieldset>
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
      // Pointer-only desktop gets a denser chip; touch keeps the 44px target.
      className={`pressable min-h-[44px] px-4 [@media(hover:hover)_and_(pointer:fine)]:min-h-9 [@media(hover:hover)_and_(pointer:fine)]:px-3 rounded-btn text-sm font-medium border transition-colors ${
        full ? "w-full text-left" : ""
      } ${
        active
          ? "bg-accent border-primary-dark text-primary-dark"
          : "bg-surface border-border text-text-secondary hover:border-text-secondary/50"
      }`}
    >
      {label}
    </button>
  );
}
