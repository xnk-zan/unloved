"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { KATEGORI_LIST } from "@/lib/types";

export default function CategoryTabs() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const active = searchParams.get("kategori") ?? "";

  function setCategory(kategori: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (kategori) params.set("kategori", kategori);
    else params.delete("kategori");
    params.delete("page");
    router.push(`/?${params.toString()}`);
  }

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1">
      <button
        type="button"
        onClick={() => setCategory("")}
        className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
          active === "" ? "bg-secondary text-text-primary" : "bg-surface border border-border text-text-secondary"
        }`}
      >
        Semua
      </button>
      {KATEGORI_LIST.map((kat) => (
        <button
          key={kat}
          type="button"
          onClick={() => setCategory(kat)}
          className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
            active === kat ? "bg-secondary text-text-primary" : "bg-surface border border-border text-text-secondary"
          }`}
        >
          {kat}
        </button>
      ))}
    </div>
  );
}
