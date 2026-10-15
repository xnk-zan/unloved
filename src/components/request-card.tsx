import Link from "next/link";
import CategoryIcon from "@/components/category-icon";
import { formatRupiah, sellerLabel, timeAgo } from "@/lib/format";
import type { Item } from "@/lib/types";

/** A want-to-buy post at shelf size: what is wanted, for how much, by whom. */
export default function RequestCard({ request }: { request: Item }) {
  return (
    <Link
      href="/dicari"
      className="group flex flex-col h-full bg-surface rounded-card border border-border shadow-soft p-4 transition-[box-shadow,transform] duration-[260ms] ease-[var(--ease-standard)] hover:shadow-lift hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
    >
      <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-accent text-primary-dark">
        <CategoryIcon name={request.kategori} />
      </span>
      <p className="mt-3 text-xs font-medium uppercase tracking-wide text-text-secondary">
        Dicari
      </p>
      <h3 className="mt-0.5 text-sm font-semibold text-text-primary leading-snug line-clamp-2 min-h-[2.5em] group-hover:underline underline-offset-2 decoration-border">
        {request.nama_barang}
      </h3>
      <p className="mt-2 text-sm text-text-secondary">
        Budget s/d{" "}
        <span className="font-bold text-primary-dark tabular-nums">
          {formatRupiah(request.harga)}
        </span>
      </p>
      <p className="mt-auto pt-3 text-xs text-text-secondary truncate" suppressHydrationWarning>
        {sellerLabel(request.profiles)} · {timeAgo(request.created_at)}
      </p>
    </Link>
  );
}
