import Link from "next/link";
import OtterMascot from "@/components/otter-mascot";

/** Closes a short grid with an invitation instead of a blank half-row. */
export default function SellTile() {
  return (
    <Link
      href="/jual"
      className="group flex flex-col items-center justify-center gap-3 text-center rounded-card border border-dashed border-border bg-surface/60 p-6 min-h-full hover:border-primary-dark hover:bg-surface transition-colors"
    >
      <OtterMascot pose="box" size={88} />
      <span className="text-sm font-semibold text-text-primary">Punya barang serupa?</span>
      <span className="text-xs text-text-secondary max-w-[16rem]">
        Pajang di UnLoved, gratis tanpa biaya admin.
      </span>
      <span className="inline-flex items-center justify-center bg-primary group-hover:bg-primary-hover text-on-primary text-sm font-semibold px-4 rounded-btn min-h-10 transition-colors">
        Jual barang
      </span>
    </Link>
  );
}
