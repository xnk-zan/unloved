import type { Metadata } from "next";
import OtterMascot from "@/components/otter-mascot";
import InstallPrompt from "@/components/install-prompt";

const DESCRIPTION =
  "Pasang UnLoved di layar utama HP-mu — buka secepat aplikasi, tanpa perlu app store.";

export const metadata: Metadata = {
  title: "Install Aplikasi",
  description: DESCRIPTION,
  alternates: { canonical: "/install" },
  openGraph: { title: "Install Aplikasi UnLoved", description: DESCRIPTION, url: "/install", type: "website" },
  twitter: { card: "summary_large_image", title: "Install Aplikasi UnLoved", description: DESCRIPTION },
};

export default function InstallPage() {
  return (
    <div className="max-w-2xl mx-auto w-full px-4 md:px-6 lg:px-10 py-10">
      <OtterMascot pose="phone" size={96} className="mb-4" />
      <h1 className="font-heading text-2xl md:text-3xl font-semibold mb-2">Install Aplikasi UnLoved</h1>
      <p className="text-text-secondary mb-8">{DESCRIPTION}</p>

      <div className="mb-10">
        <InstallPrompt />
      </div>

      <div className="flex flex-col gap-6 text-text-primary leading-relaxed">
        <Section title="Android (Chrome)">
          Ketuk tombol &ldquo;Pasang UnLoved Sekarang&rdquo; di atas kalau muncul. Kalau tidak
          muncul, buka menu titik tiga di pojok kanan atas Chrome, lalu pilih{" "}
          <strong>Install app</strong> atau <strong>Tambahkan ke layar Utama</strong>.
        </Section>

        <Section title="iPhone / iPad (Safari)">
          Ketuk ikon <strong>Bagikan</strong> (kotak dengan panah ke atas) di bar bawah Safari,
          gulir ke bawah, lalu pilih <strong>Tambah ke Layar Utama</strong>.
        </Section>

        <Section title="Kenapa install?">
          UnLoved jadi ikon tersendiri di HP-mu, terbuka lebih cepat, dan tetap bisa dibuka saat
          sinyal lemah — tanpa memakan ruang penyimpanan sebesar aplikasi native dari app store.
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
