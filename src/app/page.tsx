import { createClient } from "@/lib/supabase/server";
import ItemCard from "@/components/item-card";
import CategoryTabs from "@/components/category-tabs";
import SortSelect from "@/components/sort-select";
import { Item, Kategori } from "@/lib/types";
import { jakartaToday } from "@/lib/shop-hours";

const PAGE_SIZE = 20;

export const revalidate = 60;

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function KatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const kategori = typeof sp.kategori === "string" ? sp.kategori : "";
  const q = typeof sp.q === "string" ? sp.q : "";
  const sort = typeof sp.sort === "string" ? sp.sort : "terbaru";
  const page = Number(sp.page) > 0 ? Number(sp.page) : 1;

  const supabase = await createClient();
  // !inner so the vacation filter below removes the item, not just the embed
  let query = supabase
    .from("items")
    .select("*, profiles!inner(id, nama, email_verified_at, vacation_until)", { count: "exact" })
    .eq("status", "tersedia")
    .or(`vacation_until.is.null,vacation_until.lt.${jakartaToday()}`, {
      referencedTable: "profiles",
    });

  if (kategori) query = query.eq("kategori", kategori as Kategori);
  if (q) query = query.ilike("nama_barang", `%${q}%`);

  if (sort === "harga-rendah") query = query.order("harga", { ascending: true });
  else if (sort === "harga-tinggi") query = query.order("harga", { ascending: false });
  else query = query.order("created_at", { ascending: false });

  const from = (page - 1) * PAGE_SIZE;
  const { data: items, count, error } = await query.range(from, from + PAGE_SIZE - 1);

  const totalPages = count ? Math.ceil(count / PAGE_SIZE) : 1;

  return (
    <div className="max-w-[1200px] mx-auto w-full px-4 md:px-6 lg:px-10 py-8">
      <div className="mb-6">
        <h1 className="font-heading text-2xl md:text-3xl font-semibold text-text-primary">
          Barang Preloved dari Mahasiswa Unsoed
        </h1>
        <p className="text-text-secondary mt-1 max-w-xl">
          Siklus baik antar-angkatan — hemat biaya kuliah, dukung karya PMW, kampus bebas limbah
          konsumtif.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4">
        <CategoryTabs />
        <SortSelect />
      </div>

      {error ? (
        <ErrorState message="Gagal memuat katalog. Coba muat ulang halaman." />
      ) : !items || items.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
            {(items as Item[]).map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
          {totalPages > 1 && (
            <Pagination page={page} totalPages={totalPages} kategori={kategori} q={q} sort={sort} />
          )}
        </>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 rounded-full bg-border/30 flex items-center justify-center text-text-secondary mb-4">
        📦
      </div>
      <h4 className="font-heading text-xl">Belum ada barang di kategori ini</h4>
      <p className="text-text-secondary max-w-sm mt-1">
        Coba lihat kategori lain, atau jadilah mahasiswa pertama yang menjual barang ini di UnLoved!
      </p>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <p className="text-warning font-medium">{message}</p>
    </div>
  );
}

function Pagination({
  page,
  totalPages,
  kategori,
  q,
  sort,
}: {
  page: number;
  totalPages: number;
  kategori: string;
  q: string;
  sort: string;
}) {
  function hrefFor(p: number) {
    const params = new URLSearchParams();
    if (kategori) params.set("kategori", kategori);
    if (q) params.set("q", q);
    if (sort !== "terbaru") params.set("sort", sort);
    params.set("page", String(p));
    return `/?${params.toString()}`;
  }

  return (
    <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
      {page > 1 && (
        <a
          href={hrefFor(page - 1)}
          className="w-10 h-10 rounded-btn bg-surface border border-border flex items-center justify-center text-text-secondary hover:bg-border/20"
          aria-label="Halaman sebelumnya"
        >
          ‹
        </a>
      )}
      <span className="text-sm text-text-secondary px-2">
        Halaman {page} dari {totalPages}
      </span>
      {page < totalPages && (
        <a
          href={hrefFor(page + 1)}
          className="w-10 h-10 rounded-btn bg-surface border border-border flex items-center justify-center text-text-secondary hover:bg-border/20"
          aria-label="Halaman selanjutnya"
        >
          ›
        </a>
      )}
    </nav>
  );
}
