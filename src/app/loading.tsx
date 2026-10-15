export default function Loading() {
  return (
    <div className="container-wide py-8">
      <div className="h-8 w-2/3 max-w-md skeleton rounded-btn mb-3" />
      <div className="h-5 w-1/2 max-w-sm skeleton rounded-btn mb-8" />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 lg:gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-2">
            <div className="aspect-square skeleton rounded-card" />
            <div className="h-4 w-3/4 skeleton rounded" />
            <div className="h-4 w-1/3 skeleton rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
