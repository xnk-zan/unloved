import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tidak ada koneksi", robots: { index: false } };

export default function OfflinePage() {
  return (
    <div className="max-w-sm mx-auto w-full px-4 py-20 text-center">
      <div className="w-16 h-16 mx-auto rounded-full bg-border/30 flex items-center justify-center text-text-secondary mb-4">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M3 3l18 18M8.5 16.4a5 5 0 017 0M5.5 13a9 9 0 013.2-2.1M18.5 13a9 9 0 00-3.4-2.2M2.5 9.5a14 14 0 015-3.1M21.5 9.5a14 14 0 00-8.9-3.4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="12" cy="19.5" r="1.1" fill="currentColor" />
        </svg>
      </div>

      <h1 className="font-heading text-2xl font-semibold text-text-primary">Kamu sedang offline</h1>
      <p className="text-text-secondary mt-2">
        UnLoved butuh koneksi untuk memuat katalog. Cek sinyal atau WiFi kamu, lalu coba lagi.
      </p>
    </div>
  );
}
