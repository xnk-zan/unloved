import { toWhatsAppNumber, waItemMessage } from "@/lib/format";

export default function WhatsAppButton({
  wa,
  sellerName,
  itemName,
  price,
  template,
}: {
  wa: string;
  sellerName: string;
  itemName: string;
  price: number;
  template?: string | null;
}) {
  const href = `https://wa.me/${toWhatsAppNumber(wa)}?text=${encodeURIComponent(
    waItemMessage(sellerName, itemName, price, template)
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center justify-center gap-2 w-full bg-whatsapp hover:brightness-95 text-whatsapp-ink font-semibold text-base px-5 py-3.5 rounded-btn shadow-soft transition-all min-h-[44px]"
    >
      Chat via WhatsApp
    </a>
  );
}
