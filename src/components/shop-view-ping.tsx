"use client";

import { useEffect, useRef } from "react";

/**
 * Fires from the browser rather than the server render, so crawlers and the
 * WhatsApp link preview — neither of which runs JavaScript — never count.
 */
export default function ShopViewPing({ shopId }: { shopId: string }) {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;

    const body = JSON.stringify({ shopId, kind: "view" });
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/shop-event", new Blob([body], { type: "application/json" }));
    } else {
      fetch("/api/shop-event", { method: "POST", body, keepalive: true }).catch(() => {});
    }
  }, [shopId]);

  return null;
}
