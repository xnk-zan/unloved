import Link from "next/link";
import OtterMascot from "@/components/otter-mascot";
import HeroDismiss from "@/components/hero-dismiss";

export const HERO_COOKIE = "ul_hero_off";

/** A short pitch for first-time desktop visitors; the catalogue stays the page. */
export default function GuestHero() {
  return (
    <section
      aria-label="Tentang UnLoved"
      className="hidden lg:flex relative items-center gap-8 mb-10 rounded-sheet bg-secondary/40 border border-border pl-10 pr-6 py-6"
    >
      <OtterMascot pose="wave" size={112} className="shrink-0" />
      <div className="flex-1">
        <h2 className="font-heading text-3xl font-semibold text-text-primary">
          Barang bekas kakak tingkat, rezeki adik tingkat.
        </h2>
        <p className="text-text-secondary mt-2 max-w-xl">
          Jual-beli antar mahasiswa Unsoed lewat WhatsApp, tanpa biaya admin.
        </p>
        <div className="flex items-center gap-5 mt-5">
          <Link
            href="/jual"
            className="inline-flex items-center bg-primary hover:bg-primary-hover text-on-primary font-semibold text-sm px-5 rounded-btn shadow-soft transition-colors min-h-[44px]"
          >
            Jual barangmu
          </Link>
          <Link
            href="/landingpage"
            className="text-sm font-medium text-primary-dark underline underline-offset-4"
          >
            Kenali UnLoved
          </Link>
        </div>
      </div>
      <HeroDismiss />
    </section>
  );
}
