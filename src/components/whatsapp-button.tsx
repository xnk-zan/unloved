"use client";

import { toWhatsAppNumber, waItemMessage } from "@/lib/format";

export default function WhatsAppButton({
  wa,
  sellerName,
  itemName,
  price,
  template,
  sellerId,
}: {
  wa: string;
  sellerName: string;
  itemName: string;
  price: number;
  template?: string | null;
  sellerId?: string;
}) {
  const href = `https://wa.me/${toWhatsAppNumber(wa)}?text=${encodeURIComponent(
    waItemMessage(sellerName, itemName, price, template)
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        // beacon so the count survives the tab losing focus to WhatsApp
        if (!sellerId || !navigator.sendBeacon) return;
        const body = JSON.stringify({ shopId: sellerId, kind: "wa" });
        navigator.sendBeacon("/api/shop-event", new Blob([body], { type: "application/json" }));
      }}
      className="inline-flex items-center justify-center gap-2 w-full bg-whatsapp hover:brightness-95 text-whatsapp-ink font-semibold text-base px-5 py-3.5 rounded-btn shadow-soft transition-all min-h-[44px]"
    >
      Chat via WhatsApp
    </a>
  );
}
