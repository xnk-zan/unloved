import Link from "next/link";
import type { Metadata } from "next";
import OtterMascot from "@/components/otter-mascot";

const DESCRIPTION =
  "UnLoved adalah barkas (bursa kas barang bekas) mahasiswa Unsoed untuk titip jual, jual beli, dan konsinyasi barang preloved & karya PMW.";

export const metadata: Metadata = {
  title: "Tentang UnLoved",
  description: DESCRIPTION,
  alternates: { canonical: "/tentang" },
  openGraph: { title: "Tentang UnLoved", description: DESCRIPTION, url: "/tentang", type: "website" },
  twitter: { card: "summary_large_image", title: "Tentang UnLoved", description: DESCRIPTION },
};

export default function TentangPage() {
  return (
    <div className="max-w-2xl mx-auto w-full px-4 md:px-6 lg:px-10 py-10">
      <OtterMascot pose="box" size={96} className="mb-4" />
      <h1 className="font-heading text-2xl md:text-3xl font-semibold mb-2">Tentang UnLoved</h1>
      <p className="text-text-secondary mb-8">
        Barang lama, cerita baru — barkas kampus khusus civitas akademika Unsoed.
      </p>

      <div className="flex flex-col gap-6 text-text-primary leading-relaxed">
        <Section title="Apa itu UnLoved?">
          UnLoved adalah barkas (bursa barang bekas) online mahasiswa Universitas Jenderal
          Soedirman. Di sini kamu bisa titip jual, jual beli, atau konsinyasi barang preloved —
          mulai dari buku kuliah, jaket, elektronik, sampai karya PMW — ke sesama mahasiswa Unsoed
          tanpa biaya admin sepeser pun.
        </Section>

        <Section title="Buat siapa?">
          Buat kamu yang lagi cari barang second dengan harga bersahabat, mau thrift jaket kuliah,
          atau justru punya barang menumpuk yang ingin dijual atau dititip-jualkan. Semua transaksi
          khusus untuk pemilik email kampus <code className="bg-border/30 px-1.5 py-0.5 rounded text-sm">@mhs.unsoed.ac.id</code>{" "}
          yang aktif, jadi lebih aman karena sesama civitas akademika.
        </Section>

        <Section title="Gimana cara kerjanya?">
          Pasang barang lewat halaman{" "}
          <Link href="/jual" className="text-primary-dark font-medium underline underline-offset-4">
            Jual Barang
          </Link>
          , atau kalau lagi butuh sesuatu, pasang permintaan di{" "}
          <Link href="/dicari" className="text-primary-dark font-medium underline underline-offset-4">
            Barang Dicari
          </Link>
          . Begitu ada yang tertarik, deal dan koordinasi serah-terima langsung lewat WhatsApp —
          UnLoved cuma jadi katalog pajangan, bukan perantara pembayaran.
        </Section>

        <Section title="Kenapa jual beli barang bekas itu penting">
          Siklus baik antar-angkatan bikin biaya kuliah lebih hemat dan kampus bebas limbah
          konsumtif. Barang yang sudah tidak terpakai satu mahasiswa bisa jadi barang berguna buat
          mahasiswa lain — itu inti dari &ldquo;save, reuse, support&rdquo; ala UnLoved.
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-heading text-lg font-semibold mb-1.5">{title}</h2>
      <p className="text-text-secondary">{children}</p>
    </section>
  );
}
