"use client";

import { useRouter, useSearchParams } from "next/navigation";

export default function SortSelect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sort = searchParams.get("sort") ?? "terbaru";

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", e.target.value);
    params.delete("page");
    router.push(`/?${params.toString()}`);
  }

  return (
    <div className="flex items-center bg-surface border border-border px-3 py-2 rounded-btn">
      <label htmlFor="sort" className="text-xs text-text-secondary mr-2">
        Urutkan:
      </label>
      <select
        id="sort"
        value={sort}
        onChange={handleChange}
        className="bg-transparent text-sm text-text-primary focus:outline-none cursor-pointer"
      >
        <option value="terbaru">Terbaru</option>
        <option value="harga-rendah">Harga Terendah</option>
        <option value="harga-tinggi">Harga Tertinggi</option>
      </select>
    </div>
  );
}
