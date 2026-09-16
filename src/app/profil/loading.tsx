export default function Loading() {
  return (
    <div className="max-w-[720px] mx-auto w-full px-4 md:px-6 py-8 flex flex-col gap-6" aria-busy="true">
      <div className="h-9 w-48 skeleton rounded-btn" />
      <div className="h-44 skeleton rounded-card" />
      <div className="grid grid-cols-2 gap-4">
        <div className="h-24 skeleton rounded-card" />
        <div className="h-24 skeleton rounded-card" />
      </div>
      <div className="h-12 skeleton rounded-btn" />
      <span className="sr-only">Memuat profil</span>
    </div>
  );
}
