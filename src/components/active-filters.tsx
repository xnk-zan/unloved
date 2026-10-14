"use client";

import { useRouter, useSearchParams } from "next/navigation";

const LABELS: { keys: string[]; label: (p: URLSearchParams) => string | null }[] = [
  { keys: ["q"], label: (p) => (p.get("q") ? `“${p.get("q")}”` : null) },
  { keys: ["kategori"], label: (p) => p.get("kategori") },
  { keys: ["kondisi"], label: (p) => p.get("kondisi") },
  { keys: ["kabupaten"], label: (p) => p.get("kabupaten") },
  { keys: ["fakultas"], label: (p) => p.get("fakultas") },
  { keys: ["tag"], label: (p) => (p.get("tag") ? `#${p.get("tag")}` : null) },
  {
    keys: ["hargaMin", "hargaMax"],
    label: (p) => {
      const min = p.get("hargaMin");
      const max = p.get("hargaMax");
      if (!min && !max) return null;
      return `Rp ${min ? Number(min).toLocaleString("id-ID") : "0"} – ${
        max ? Number(max).toLocaleString("id-ID") : "∞"
      }`;
    },
  },
];

/** Desktop-only: what is filtering the grid right now, each removable in one click. */
export default function ActiveFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const chips = LABELS.flatMap(({ keys, label }) => {
    const text = label(searchParams);
    return text ? [{ keys, text }] : [];
  });
  if (chips.length === 0) return null;

  function remove(keys: string[]) {
    const params = new URLSearchParams(searchParams.toString());
    keys.forEach((key) => params.delete(key));
    params.delete("page");
    router.push(`/?${params.toString()}`, { scroll: false });
  }

  return (
    <ul className="hidden lg:flex flex-wrap gap-2 mt-3" aria-label="Filter aktif">
      {chips.map(({ keys, text }) => (
        <li key={keys.join()}>
          <button
            type="button"
            onClick={() => remove(keys)}
            aria-label={`Hapus filter ${text}`}
            className="inline-flex items-center gap-1.5 min-h-[36px] pl-3 pr-2 rounded-full bg-secondary text-sm font-medium text-text-primary hover:bg-secondary/70 transition-colors"
          >
            {text}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M7 7l10 10M17 7L7 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </li>
      ))}
    </ul>
  );
}
