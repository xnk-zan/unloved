export default function Loading() {
  return (
    <div className="max-w-[1200px] mx-auto w-full px-4 md:px-6 lg:px-10 py-8" aria-busy="true">
      <div className="h-24 skeleton rounded-card mb-8" />
      <div className="h-7 w-44 skeleton rounded-btn mb-4" />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="aspect-[4/5] skeleton rounded-card" />
        ))}
      </div>
      <span className="sr-only">Memuat profil penjual</span>
    </div>
  );
}
