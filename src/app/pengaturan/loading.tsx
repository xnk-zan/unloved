export default function Loading() {
  return (
    <div className="max-w-[720px] mx-auto w-full px-4 md:px-6 py-8 flex flex-col gap-5" aria-busy="true">
      <div className="h-9 w-40 skeleton rounded-btn" />
      <div className="h-64 skeleton rounded-card" />
      <div className="h-72 skeleton rounded-card" />
      <span className="sr-only">Memuat pengaturan</span>
    </div>
  );
}
