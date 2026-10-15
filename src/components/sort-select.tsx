"use client";

import { useId } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SORTS } from "@/components/filter-fields";

export default function SortSelect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sort = searchParams.get("sort") ?? "terbaru";
  // Tablet and desktop each render one, so a fixed id would be duplicated.
  const selectId = useId();

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", e.target.value);
    params.delete("page");
    router.push(`/?${params.toString()}`);
  }

  return (
    <div className="flex items-center bg-surface border border-border px-3 min-h-10 rounded-btn">
      <label htmlFor={selectId} className="text-xs text-text-secondary mr-2">
        Urutkan:
      </label>
      <select
        id={selectId}
        value={sort}
        onChange={handleChange}
        className="bg-transparent text-sm text-text-primary focus:outline-none cursor-pointer"
      >
        {SORTS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
