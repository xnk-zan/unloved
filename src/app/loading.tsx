export default function Loading() {
  return (
    <div className="container-wide py-6 lg:py-8" aria-busy="true" aria-label="Memuat katalog">
      <div className="lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-10 xl:gap-12">
        <div className="hidden lg:flex flex-col gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={`nav-${i}`} className="h-10 skeleton rounded-btn" />
          ))}
          <div className="h-4 w-20 skeleton rounded mt-6 mb-2" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={`kat-${i}`} className="h-10 skeleton rounded-btn" />
          ))}
        </div>

        <div className="min-w-0">
          <div className="h-8 w-2/3 max-w-md skeleton rounded-btn mb-3" />
          <div className="h-5 w-1/2 max-w-sm skeleton rounded-btn mb-8" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 lg:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-2">
                <div className="aspect-square skeleton rounded-card" />
                <div className="h-4 w-1/3 skeleton rounded" />
                <div className="h-4 w-3/4 skeleton rounded" />
                <div className="h-3 w-1/2 skeleton rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
