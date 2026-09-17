"use client";

import Link from "next/link";

/**
 * Scoped boundary so a failed page keeps the header, the tab bar and the theme.
 * Without it every render error escalated to global-error.tsx, which replaces
 * the whole document.
 */
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-4 py-24">
      <div className="w-16 h-16 rounded-full bg-warning/15 flex items-center justify-center text-warning mb-4">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 8v5M12 16.5v.5M10.3 3.9L2.5 17.4A2 2 0 004.2 20.5h15.6a2 2 0 001.7-3.1L13.7 3.9a2 2 0 00-3.4 0z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <h1 className="font-heading text-2xl font-semibold">Ada yang salah</h1>
      <p className="text-text-secondary max-w-sm mt-1">
        Halaman ini gagal dimuat. Biasanya cukup dicoba lagi sebentar.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-on-primary font-semibold px-5 py-3 rounded-btn transition-colors min-h-[44px]"
        >
          Coba Lagi
        </button>
        <Link
          href="/"
          className="inline-flex items-center justify-center border border-border text-text-primary font-medium px-5 py-3 rounded-btn hover:bg-border/30 transition-colors min-h-[44px]"
        >
          Kembali ke Katalog
        </Link>
      </div>
    </div>
  );
}
