import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Image from "next/image";
import type { Metadata } from "next";
import { Item } from "@/lib/types";
import { formatRupiah } from "@/lib/format";
import WhatsAppButton from "@/components/whatsapp-button";
import ReportModal from "@/components/report-modal";

type Params = Promise<{ id: string }>;

async function getItem(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("items")
    .select("*, profiles(nama)")
    .eq("id", id)
    .maybeSingle();
  return data as Item | null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const item = await getItem(id);
  if (!item) return { title: "Barang tidak ditemukan" };

  const title = `${item.nama_barang} — ${formatRupiah(item.harga)}`;
  const description = `Dijual di UnLoved: ${item.nama_barang}, kondisi ${item.kondisi}. ${
    item.deskripsi ?? ""
  }`.slice(0, 160);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: item.foto_url }],
      type: "website",
    },
  };
}

export default async function ItemDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const item = await getItem(id);
  if (!item) notFound();

  return (
    <div className="max-w-[1000px] mx-auto w-full px-4 md:px-6 lg:px-10 py-8 grid md:grid-cols-2 gap-8">
      <div className="relative w-full aspect-square bg-border/20 rounded-card overflow-hidden">
        <Image src={item.foto_url} alt={item.nama_barang} fill sizes="500px" className="object-cover" />
        {item.status === "terjual" && (
          <span className="absolute top-3 left-3 bg-warning text-white px-3 py-1 rounded-full text-xs font-semibold">
            Terjual
          </span>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <span className="inline-block bg-secondary/70 text-text-primary px-2.5 py-0.5 rounded-full text-xs font-semibold mb-2">
            {item.kategori}
          </span>
          <h1 className="font-heading text-2xl md:text-3xl font-semibold text-text-primary">
            {item.nama_barang}
          </h1>
          <p className="text-2xl font-bold text-primary-dark mt-2">{formatRupiah(item.harga)}</p>
        </div>

        <div className="flex items-center gap-3 text-sm text-text-secondary">
          <span className="bg-border/30 px-2.5 py-1 rounded-md">{item.kondisi}</span>
          {item.profiles?.nama && <span>Penjual: {item.profiles.nama}</span>}
        </div>

        {item.deskripsi && (
          <p className="text-text-primary leading-relaxed whitespace-pre-wrap">{item.deskripsi}</p>
        )}

        {item.status === "tersedia" ? (
          <WhatsAppButton
            wa={item.wa}
            sellerName={item.profiles?.nama ?? "Penjual"}
            itemName={item.nama_barang}
            price={item.harga}
          />
        ) : (
          <p className="text-warning font-medium text-sm">Barang ini sudah terjual.</p>
        )}

        <div>
          <ReportModal itemId={item.id} />
        </div>
      </div>
    </div>
  );
}
