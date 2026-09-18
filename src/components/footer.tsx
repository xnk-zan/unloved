import Link from "next/link";
import OtterMascot from "@/components/otter-mascot";

export default function Footer() {
  return (
    <footer className="w-full bg-border/10 border-t border-border mt-16">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-10 py-8 md:py-10 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-4 text-center md:text-left">
        <div>
          <div className="flex items-center justify-center md:justify-start gap-2">
            <OtterMascot size={24} />
            <span className="font-heading text-lg font-semibold text-text-primary">UnLoved</span>
            <span className="text-[11px] tracking-wider uppercase text-text-secondary">
              Unsoed Preloved
            </span>
          </div>
          <p className="text-sm text-text-secondary mt-1 max-w-xs md:max-w-md mx-auto md:mx-0">
            Katalog pajangan barang preloved &amp; karya PMW civitas akademika Unsoed.
          </p>
        </div>

        {/* Compact tap-target grid on mobile; the flat inline row returns from sm up. */}
        <div className="sm:hidden w-full max-w-xs">
          <p className="text-[11px] font-semibold tracking-wider uppercase text-text-secondary mb-2">
            Tautan
          </p>
          <div className="grid grid-cols-2 gap-y-1 text-left">
            <Link href="/" className="min-h-[44px] flex items-center text-sm text-text-secondary hover:text-text-primary transition-colors">
              Katalog
            </Link>
            <Link href="/tentang" className="min-h-[44px] flex items-center text-sm text-text-secondary hover:text-text-primary transition-colors">
              Tentang
            </Link>
            <Link href="/jual" className="min-h-[44px] flex items-center text-sm text-text-secondary hover:text-text-primary transition-colors">
              Jual Barang
            </Link>
            <Link href="/dicari" className="min-h-[44px] flex items-center text-sm text-text-secondary hover:text-text-primary transition-colors">
              Barang Dicari
            </Link>
            <Link href="/syarat-dan-ketentuan" className="min-h-[44px] flex items-center text-sm text-text-secondary hover:text-text-primary transition-colors">
              Syarat &amp; Ketentuan
            </Link>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-4 text-sm text-text-secondary">
          <Link href="/" className="hover:text-text-primary transition-colors">
            Katalog
          </Link>
          <Link href="/tentang" className="hover:text-text-primary transition-colors">
            Tentang
          </Link>
          <Link href="/jual" className="hover:text-text-primary transition-colors">
            Jual Barang
          </Link>
          <Link href="/dicari" className="hover:text-text-primary transition-colors">
            Barang Dicari
          </Link>
          <Link href="/install" className="hover:text-text-primary transition-colors">
            Install Aplikasi
          </Link>
          <Link href="/syarat-dan-ketentuan" className="hover:text-text-primary transition-colors">
            Syarat &amp; Ketentuan
          </Link>
        </div>
      </div>
      <p className="text-center text-xs text-text-secondary pb-tabbar sm:pb-6">
        © {new Date().getFullYear()} UnLoved • Inisiatif Mahasiswa Universitas Jenderal Soedirman
      </p>
    </footer>
  );
}
