export function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatTanggal(iso: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

// Indonesian mobile number -> 62xxxxxxxxxx (no plus, no leading zero) for wa.me links
export function toWhatsAppNumber(wa: string) {
  const digits = wa.replace(/\D/g, "");
  if (digits.startsWith("0")) return "62" + digits.slice(1);
  if (digits.startsWith("62")) return digits;
  return "62" + digits;
}

export function waItemMessage(
  sellerName: string,
  itemName: string,
  price: number,
  template?: string | null
) {
  if (template?.trim()) {
    return template
      .replaceAll("{barang}", itemName)
      .replaceAll("{harga}", formatRupiah(price))
      .replaceAll("{penjual}", sellerName);
  }

  return `Halo kak ${sellerName}, saya mahasiswa Unsoed tertarik dengan barang preloved "${itemName}" seharga ${formatRupiah(
    price
  )} yang dipasang di UnLoved. Apakah masih tersedia untuk COD di sekitar kampus?`;
}

/**
 * The one place that decides what a seller is called. A shop name is a display
 * choice, so it wins where it is set — but the catalogue card, the detail page
 * and the WhatsApp draft all have to agree, or the same seller appears under two
 * names and the buyer thinks they clicked the wrong listing.
 */
export function sellerLabel(
  profile: { nama?: string | null; shop_name?: string | null } | null | undefined
) {
  return profile?.shop_name?.trim() || profile?.nama?.trim() || "Penjual";
}

/** Opening line for someone contacting a shop rather than asking about one item. */
export function waShopMessage(sellerName: string) {
  return `Halo kak ${sellerName}, saya mahasiswa Unsoed. Saya mau tanya soal barang yang dipajang di toko UnLoved kamu.`;
}

/** Opening line for a seller answering someone's want-to-buy post. */
export function waOfferMessage(requesterName: string, itemName: string) {
  return `Halo kak ${requesterName}, saya lihat kamu lagi cari "${itemName}" di UnLoved. Kebetulan saya punya, boleh dibahas?`;
}

const AGO_STEPS: [seconds: number, unit: string][] = [
  [60 * 60 * 24 * 365, "tahun"],
  [60 * 60 * 24 * 30, "bulan"],
  [60 * 60 * 24 * 7, "minggu"],
  [60 * 60 * 24, "hari"],
  [60 * 60, "jam"],
  [60, "menit"],
];

/**
 * "2 jam lalu". Hand-rolled rather than Intl.RelativeTimeFormat: Node and the
 * browser ship different ICU data, and "2 jam yang lalu" on the server against
 * "2 jam lalu" in the browser is a hydration mismatch on every card.
 */
export function timeAgo(iso: string, now: number = Date.now()) {
  const seconds = Math.max(0, (now - new Date(iso).getTime()) / 1000);
  for (const [size, unit] of AGO_STEPS) {
    if (seconds >= size) return `${Math.floor(seconds / size)} ${unit} lalu`;
  }
  return "baru saja";
}
