import Link from "next/link";
import OtterMascot from "@/components/otter-mascot";

const COLUMNS = [
  {
    title: "Jelajah",
    links: [
      { href: "/", label: "Katalog" },
      { href: "/cari", label: "Cari barang & toko" },
      { href: "/dicari", label: "Barang Dicari" },
    ],
  },
  {
    title: "Jual",
    links: [
      { href: "/jual", label: "Jual Barang" },
      { href: "/listing-saya", label: "Listing Saya" },
      { href: "/profil", label: "Toko Saya" },
    ],
  },
  {
    title: "Bantuan",
    links: [
      { href: "/tentang", label: "Tentang UnLoved" },
      { href: "/install", label: "Install Aplikasi" },
      { href: "/syarat-dan-ketentuan", label: "Syarat & Ketentuan" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="hidden sm:block w-full bg-border/10 border-t border-border mt-20">
      <div className="container-wide py-12 grid gap-10 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
        <div className="max-w-sm">
          <div className="flex items-center gap-2">
            <OtterMascot size={32} />
            <span className="font-heading text-xl font-semibold text-text-primary">UnLoved</span>
          </div>
          <p className="text-sm text-text-secondary mt-3 leading-relaxed">
            Katalog pajangan barang preloved &amp; karya PMW civitas akademika Unsoed. Transaksi
            langsung via WhatsApp, tanpa biaya admin.
          </p>
        </div>

        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-3">
              {column.title}
            </p>
            <ul className="flex flex-col">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center min-h-[36px] text-sm text-text-primary/80 hover:text-primary-dark transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="container-wide">
        <p className="border-t border-border py-6 text-xs text-text-secondary">
          © {new Date().getFullYear()} UnLoved • Inisiatif Mahasiswa Universitas Jenderal Soedirman
        </p>
      </div>
    </footer>
  );
}
