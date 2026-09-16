import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { formatTanggal } from "@/lib/format";
import ItemCard from "@/components/item-card";
import VerifiedBadge from "@/components/verified-badge";
import type { Item, Profile } from "@/lib/types";

export const revalidate = 60;

type Params = Promise<{ id: string }>;

async function getPenjual(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, nama, email_verified_at, created_at")
    .eq("id", id)
    .maybeSingle();
  return data as Pick<Profile, "id" | "nama" | "email_verified_at" | "created_at"> | null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const penjual = await getPenjual(id);
  if (!penjual) return { title: "Penjual tidak ditemukan" };

  const title = `${penjual.nama} — Penjual di UnLoved`;
  const description = `Lihat barang preloved & karya yang dijual ${penjual.nama}, mahasiswa Unsoed, di UnLoved.`;

  return {
    title,
    description,
    openGraph: { title, description, type: "profile" },
  };
}

export default async function PenjualPage({ params }: { params: Params }) {
  const { id } = await params;
  const penjual = await getPenjual(id);
  if (!penjual) notFound();

  const supabase = await createClient();
  const { data: items, error } = await supabase
    .from("items")
    .select("*, profiles(id, nama, email_verified_at)")
    .eq("user_id", id)
    .eq("status", "tersedia")
    .order("created_at", { ascending: false });

  return (
    <div className="max-w-[1200px] mx-auto w-full px-4 md:px-6 lg:px-10 py-8">
      <header className="bg-surface border border-border rounded-card p-5 shadow-soft mb-8">
        <div className="flex items-center gap-2 flex-wrap">
          <h1 className="font-heading text-2xl md:text-3xl font-semibold text-text-primary">
            {penjual.nama}
          </h1>
          {penjual.email_verified_at && <VerifiedBadge size="md" />}
        </div>
        <p className="text-text-secondary text-sm mt-1">
          Mahasiswa Unsoed · Bergabung {formatTanggal(penjual.created_at)}
        </p>
      </header>

      <h2 className="font-heading text-xl font-semibold text-text-primary mb-4">
        Barang yang dijual
      </h2>

      {error ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-warning font-medium">
            Gagal memuat barang penjual ini. Coba muat ulang halaman.
          </p>
        </div>
      ) : !items || items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-border/30 flex items-center justify-center mb-4">
            🏷️
          </div>
          <h3 className="font-heading text-xl">Belum ada barang aktif</h3>
          <p className="text-text-secondary max-w-sm mt-1">
            {penjual.nama} belum memasang barang, atau semua barangnya sudah terjual.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
          {(items as Item[]).map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
