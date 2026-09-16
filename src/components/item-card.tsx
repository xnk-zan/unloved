import Link from "next/link";
import Image from "next/image";
import { Item } from "@/lib/types";
import { formatRupiah } from "@/lib/format";
import VerifiedBadge from "@/components/verified-badge";

export default function ItemCard({ item }: { item: Item }) {
  return (
    <Link
      href={`/item/${item.id}`}
      className="group flex flex-col bg-surface rounded-card overflow-hidden border border-border shadow-soft hover:shadow-md transition-shadow"
    >
      <div className="relative w-full aspect-[4/5] bg-border/20 overflow-hidden">
        <Image
          src={item.foto_urls[0]}
          alt={item.nama_barang}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <span className="absolute top-2.5 left-2.5 bg-secondary/90 text-text-primary px-2.5 py-0.5 rounded-full text-xs font-semibold backdrop-blur-sm">
          {item.kategori}
        </span>
        <span className="absolute bottom-2.5 left-2.5 bg-surface/85 backdrop-blur-sm text-text-secondary px-2 py-0.5 rounded-md text-xs">
          {item.kondisi}
        </span>
      </div>
      <div className="p-3 flex flex-col gap-1">
        <h3 className="font-heading text-base font-medium leading-snug line-clamp-2 group-hover:text-primary-dark transition-colors">
          {item.nama_barang}
        </h3>
        <p className="text-base font-semibold text-primary-dark">{formatRupiah(item.harga)}</p>
        {item.profiles?.nama && (
          <p className="text-xs text-text-secondary flex items-center gap-1 min-w-0">
            <span className="truncate">{item.profiles.nama}</span>
            {item.profiles.email_verified_at && <VerifiedBadge />}
          </p>
        )}
      </div>
    </Link>
  );
}
