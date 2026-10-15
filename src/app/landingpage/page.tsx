import Link from "next/link";
import type { Metadata } from "next";
import OtterMascot from "@/components/otter-mascot";
import ItemCard from "@/components/item-card";
import { createClient } from "@/lib/supabase/server";
import { catalogQuery } from "@/lib/catalog-query";
import { KATEGORI_LIST, type Item } from "@/lib/types";
import CategoryIcon from "@/components/category-icon";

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

export const revalidate = 300;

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

const primaryButton =
  "inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-on-primary font-semibold px-7 py-3 rounded-btn shadow-soft transition-colors duration-200 min-h-[44px]";

export default async function LandingPage() {
  const supabase = await createClient();
  // A failed fetch just hides the strip; the page still sells itself without it.
  // Five: exactly one row of the five-column desktop grid.
  const { data } = await catalogQuery(supabase, {}, 0, 4);
  const latest = (data as Item[] | null) ?? [];

  return (
    <div className="w-full">
      <section className="container-wide pt-6 pb-14 lg:pt-14 text-center flex flex-col items-center">
        <OtterMascot pose="wave" size={160} className="mb-6" />
        <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-semibold leading-[1.08] max-w-3xl">
          Barang lama, cerita baru — khusus civitas Unsoed
        </h1>
        <p className="text-text-secondary text-base md:text-lg mt-5 mb-8 max-w-xl">{DESCRIPTION}</p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link href="/" className={primaryButton}>
            Jelajahi Katalog
          </Link>
          <Link
            href="/jual"
            className="inline-flex items-center justify-center border border-border hover:bg-border/20 text-text-primary font-semibold px-7 py-3 rounded-btn transition-colors duration-200 min-h-[44px]"
          >
            Mulai Jual
          </Link>
        </div>
      </section>

      {latest.length > 0 && (
        <section aria-labelledby="latest-heading" className="container-wide pb-16">
          <div className="flex items-end justify-between gap-4 mb-5">
            <h2 id="latest-heading" className="font-heading text-xl md:text-2xl font-semibold">
              Baru dipajang minggu ini
            </h2>
            <Link
              href="/"
              className="text-sm font-medium text-primary-dark underline underline-offset-4 whitespace-nowrap"
            >
              Lihat semua
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-6">
            {latest.map((item, i) => (
              <div key={item.id} className={i === 2 ? "hidden md:block" : i >= 3 ? "hidden lg:block" : ""}>
                <ItemCard item={item} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="bg-border/10 border-y border-border py-14 lg:py-20">
        <div className="container-wide">
          <h2 className="font-heading text-2xl md:text-3xl font-semibold text-center mb-12">
            Gimana cara kerjanya?
          </h2>
          <ol className="grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x divide-border">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex flex-col items-center text-center gap-3 md:px-10">
                <OtterMascot pose={step.pose} size={84} />
                <span className="font-heading text-4xl font-semibold text-primary-dark/70" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="font-heading text-xl font-semibold">{step.title}</h3>
                <p className="text-text-secondary text-sm max-w-xs">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-wide py-14 lg:py-20">
        <h2 className="font-heading text-2xl md:text-3xl font-semibold text-center mb-10">
          Cari kategori favoritmu
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {KATEGORI_LIST.map((kategori) => (
            <Link
              key={kategori}
              href={`/?kategori=${encodeURIComponent(kategori)}`}
              className="group rounded-card border border-border bg-surface hover:border-primary-dark hover:-translate-y-0.5 hover:shadow-lift transition-[transform,box-shadow,border-color] duration-[260ms] px-4 py-7 text-center text-base font-semibold min-h-[44px] flex flex-col items-center justify-center gap-3 motion-reduce:hover:translate-y-0"
            >
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-secondary text-text-primary group-hover:bg-accent group-hover:text-primary-dark transition-colors">
                <CategoryIcon name={kategori} size={22} />
              </span>
              {kategori}
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-secondary/15 py-14 lg:py-20">
        <div className="container-wide text-center flex flex-col items-center gap-4">
          <OtterMascot pose="box" size={96} />
          <h2 className="font-heading text-2xl md:text-3xl font-semibold">
            Siap titip jual atau cari barang?
          </h2>
          <p className="text-text-secondary max-w-md">
            Save, reuse, support — siklus baik antar-angkatan yang bikin kuliah lebih hemat.
          </p>
          <Link href="/" className={primaryButton}>
            Buka Katalog UnLoved
          </Link>
        </div>
      </section>
    </div>
  );
}
