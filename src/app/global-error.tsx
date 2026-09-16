"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen flex items-center justify-center bg-[#FFFBF8] text-[#2D2A26] font-sans px-4">
        <div className="max-w-sm text-center">
          <h1 className="text-xl font-semibold mb-2">Ada yang salah</h1>
          <p className="text-sm text-[#6B6560] mb-4">
            Terjadi kesalahan tak terduga. Coba muat ulang halaman.
          </p>
          <button
            onClick={reset}
            className="bg-[#E8B4B8] text-[#2D2A26] font-semibold px-5 py-2.5 rounded-lg"
          >
            Coba Lagi
          </button>
        </div>
      </body>
    </html>
  );
}
