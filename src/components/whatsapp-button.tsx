"use client";

import { toWhatsAppNumber, waItemMessage, waShopMessage } from "@/lib/format";

export default function WhatsAppButton({
  wa,
  sellerName,
  itemName,
  price,
  template,
  sellerId,
  label = "Chat via WhatsApp",
}: {
  wa: string;
  sellerName: string;
  /** Omitted when contacting the shop itself rather than asking about one item. */
  itemName?: string;
  price?: number;
  template?: string | null;
  sellerId?: string;
  label?: string;
}) {
  const message =
    itemName && price !== undefined
      ? waItemMessage(sellerName, itemName, price, template)
      : waShopMessage(sellerName);

  const href = `https://wa.me/${toWhatsAppNumber(wa)}?text=${encodeURIComponent(message)}`;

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
      {label}
    </a>
  );
}
