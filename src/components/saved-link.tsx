"use client";

import Link from "next/link";
import { useFavorites } from "@/components/favorites-provider";
import CategoryIcon from "@/components/category-icon";

/** Header heart with the saved count, desktop only (phones reach it via Lainnya). */
export default function SavedLink() {
  const { ids } = useFavorites();
  const count = ids.size;

  return (
    <Link
      href="/disimpan"
      aria-label={count > 0 ? `Disimpan, ${count} barang` : "Disimpan"}
      className="relative hidden lg:inline-flex items-center justify-center w-11 h-11 rounded-btn text-text-secondary hover:text-text-primary hover:bg-secondary transition-colors"
    >
      <CategoryIcon name="Disimpan" />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-1.5 right-1.5 min-w-4 h-4 px-1 rounded-full bg-primary text-on-primary text-[10px] font-bold leading-4 text-center tabular-nums"
        >
          {count}
        </span>
      )}
    </Link>
  );
}
