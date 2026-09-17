import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan",
  robots: { index: false },
};

/**
 * Listing links spread through WhatsApp groups and outlive the listing itself,
 * so a dead link is a normal thing to hit here, not an edge case. It lands on a
 * page that still looks like UnLoved and offers a way onward.
 */
export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center text-center px-4 py-24">
      <div className="w-16 h-16 rounded-full bg-border/30 flex items-center justify-center text-text-secondary mb-4">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.35-4.35M9 9l4 4M13 9l-4 4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <h1 className="font-heading text-2xl font-semibold">Halamannya nggak ketemu</h1>
      <p className="text-text-secondary max-w-sm mt-1">
        Barangnya mungkin sudah terjual atau dihapus penjualnya. Coba cari barang lain yuk!
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-on-primary font-semibold px-5 py-3 rounded-btn transition-colors min-h-[44px]"
      >
        Lihat Katalog
      </Link>
    </div>
  );
}
