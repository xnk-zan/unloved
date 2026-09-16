export default function Loading() {
  return (
    <div className="max-w-[1200px] mx-auto w-full px-4 md:px-6 lg:px-10 py-6" aria-busy="true">
      <div className="rounded-card overflow-hidden border border-border mb-8">
        <div className="w-full aspect-[3/1] skeleton" />
        <div className="px-5 pb-5">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full skeleton border-4 border-surface -mt-10 sm:-mt-12" />
          <div className="h-8 w-56 skeleton rounded-btn mt-4" />
          <div className="h-4 w-72 skeleton rounded-btn mt-3" />
          <div className="h-4 w-48 skeleton rounded-btn mt-3" />
        </div>
      </div>
      <div className="h-7 w-44 skeleton rounded-btn mb-4" />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="aspect-[4/5] skeleton rounded-card" />
        ))}
      </div>
      <span className="sr-only">Memuat toko</span>
    </div>
  );
}
