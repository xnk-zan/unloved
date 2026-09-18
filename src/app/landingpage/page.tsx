import Link from "next/link";
import type { Metadata } from "next";
import OtterMascot from "@/components/otter-mascot";

const TITLE = "UnLoved — Barkas Online Khusus Mahasiswa Unsoed";
const DESCRIPTION =
  "Jual, titip jual, atau cari barang preloved & karya PMW sesama mahasiswa Unsoed. Deal langsung lewat WhatsApp, tanpa biaya admin.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/landingpage" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/landingpage", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const STEPS = [
  {
    pose: "sign" as const,
    title: "Pasang Barang",
    body: "Foto, kasih harga, upload lewat halaman Jual Barang. Gratis, tanpa biaya admin.",
  },
  {
    pose: "search" as const,
    title: "Ketemu Peminat",
    body: "Barangmu muncul di katalog kampus, dicari mahasiswa Unsoed yang butuh.",
  },
  {
    pose: "wave" as const,
    title: "Deal via WhatsApp",
    body: "Chat langsung, sepakati harga & serah terima. UnLoved cuma jadi katalog pajangan.",
  },
];

const CATEGORIES = [
  { label: "Buku Kuliah", query: "buku" },
  { label: "Elektronik", query: "elektronik" },
  { label: "Fashion & Jaket", query: "fashion" },
  { label: "Karya PMW", query: "pmw" },
];

export default function LandingPage() {
  return (
    <div className="w-full">
      <section className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-10 pt-6 pb-16 flex flex-col md:flex-row items-center gap-10">
        <div className="flex-1 text-center md:text-left">
          <h1 className="font-heading text-3xl md:text-4xl font-semibold leading-tight mb-4">
            Barang lama, cerita baru — khusus civitas Unsoed
          </h1>
          <p className="text-text-secondary text-base md:text-lg mb-8 max-w-lg mx-auto md:mx-0">
            {DESCRIPTION}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
            <Link
              href="/"
              className="inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-on-primary font-semibold px-6 py-3 rounded-btn shadow-soft transition-colors duration-200 min-h-[44px]"
            >
              Jelajahi Katalog
            </Link>
            <Link
              href="/jual"
              className="inline-flex items-center justify-center border border-border hover:bg-border/20 text-text-primary font-semibold px-6 py-3 rounded-btn transition-colors duration-200 min-h-[44px]"
            >
              Mulai Jual
            </Link>
          </div>
        </div>
        <div className="shrink-0">
          <OtterMascot pose="wave" size={220} />
        </div>
      </section>

      <section className="bg-border/10 border-y border-border py-14">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-10">
          <h2 className="font-heading text-2xl font-semibold text-center mb-10">Gimana cara kerjanya?</h2>
          <div className="grid gap-8 sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <div key={step.title} className="flex flex-col items-center text-center gap-3">
                <OtterMascot pose={step.pose} size={72} />
                <span className="text-[11px] font-semibold tracking-wider uppercase text-primary-dark">
                  Langkah {i + 1}
                </span>
                <h3 className="font-heading text-lg font-semibold">{step.title}</h3>
                <p className="text-text-secondary text-sm max-w-xs">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-10 py-14">
        <h2 className="font-heading text-2xl font-semibold text-center mb-10">Cari kategori favoritmu</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.query}
              href={`/cari?kategori=${cat.query}`}
              className="rounded-card border border-border bg-surface hover:border-primary transition-colors duration-200 px-4 py-6 text-center font-medium min-h-[44px] flex items-center justify-center"
            >
              {cat.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-secondary/15 py-14">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-10 text-center flex flex-col items-center gap-4">
          <OtterMascot pose="box" size={80} />
          <h2 className="font-heading text-2xl font-semibold">Siap titip jual atau cari barang?</h2>
          <p className="text-text-secondary max-w-md">
            Save, reuse, support — siklus baik antar-angkatan yang bikin kuliah lebih hemat.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-on-primary font-semibold px-6 py-3 rounded-btn shadow-soft transition-colors duration-200 min-h-[44px]"
          >
            Buka Katalog UnLoved
          </Link>
        </div>
      </section>
    </div>
  );
}
