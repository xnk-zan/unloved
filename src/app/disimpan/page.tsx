import type { Metadata } from "next";
import SavedItems from "@/components/saved-items";

export const metadata: Metadata = {
  title: "Disimpan",
  description: "Barang preloved yang kamu simpan di UnLoved.",
  robots: { index: false },
};

export default function DisimpanPage() {
  return (
    <div className="container-wide py-6 lg:py-8">
      <h1 className="text-2xl md:text-[28px] font-semibold text-text-primary">Disimpan</h1>
      <p className="text-text-secondary mt-1 mb-6">
        Barang yang kamu tandai. Tanpa akun, daftarnya tersimpan di perangkat ini saja.
      </p>
      <SavedItems />
    </div>
  );
}
