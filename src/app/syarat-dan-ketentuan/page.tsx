import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description: "Syarat dan ketentuan penggunaan platform UnLoved.",
};

export default function SyaratDanKetentuanPage() {
  return (
    <div className="max-w-2xl mx-auto w-full px-4 md:px-6 lg:px-10 py-10">
      <h1 className="font-heading text-2xl md:text-3xl font-semibold mb-2">
        Syarat &amp; Ketentuan
      </h1>
      <p className="text-text-secondary mb-8">
        Terakhir diperbarui September 2026. Dengan menggunakan UnLoved, kamu setuju dengan hal-hal
        berikut.
      </p>

      <div className="flex flex-col gap-6 text-text-primary leading-relaxed">
        <Section title="1. UnLoved hanya platform pajangan">
          UnLoved adalah katalog barang preloved &amp; karya PMW civitas akademika Unsoed. Kami{" "}
          <strong>tidak</strong> memproses pembayaran, pengiriman, atau serah-terima barang.
          Seluruh koordinasi transaksi dilakukan langsung antara pembeli dan penjual melalui
          WhatsApp.
        </Section>

        <Section title="2. Transaksi sepenuhnya tanggung jawab pengguna">
          Pembayaran, negosiasi harga, kualitas barang, dan proses COD (Cash On Delivery)
          sepenuhnya menjadi tanggung jawab pembeli dan penjual masing-masing. UnLoved tidak
          bertanggung jawab atas kerugian yang timbul dari transaksi antar pengguna.
        </Section>

        <Section title="3. Keamanan transaksi COD">
          Disarankan bertemu di titik ramai dan terang di lingkungan kampus (Perpustakaan Pusat,
          Gazebo FEB, Kantin Margono, Gerbang Utama Blater, atau titik keramaian fakultas
          lainnya). Hindari transaksi di tempat sepi atau di luar jam operasional kampus.

        </Section>

        <Section title="4. Akun &amp; identitas">
          Akses posting barang dibatasi untuk pemilik email kampus{" "}
          <code className="bg-border/30 px-1.5 py-0.5 rounded text-sm">@mhs.unsoed.ac.id</code>{" "}
          yang aktif. Kamu bertanggung jawab penuh atas seluruh listing yang dipasang menggunakan
          akunmu.
        </Section>

        <Section title="5. Konten yang dilarang">
          Barang ilegal, palsu, curian, atau melanggar hukum tidak boleh dipasang. Admin berhak
          menurunkan (take down) listing dan menangguhkan hak posting akun yang melanggar, baik
          atas laporan pengguna lain maupun temuan langsung tim moderasi.
        </Section>

        <Section title="6. Pelaporan">
          Siapa saja — termasuk pengunjung tanpa login — dapat melaporkan barang yang dicurigai
          palsu, calo, atau melanggar ketentuan melalui tombol &quot;Laporkan Barang&quot; di
          halaman detail barang.
        </Section>

        <Section title="7. Perubahan ketentuan">
          Ketentuan ini dapat diperbarui sewaktu-waktu. Perubahan signifikan akan diumumkan melalui
          kanal komunitas resmi UnLoved.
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
