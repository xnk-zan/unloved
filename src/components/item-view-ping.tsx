"use client";

import { useEffect, useRef } from "react";
import { pushFront, RECENTLY_VIEWED_KEY } from "@/lib/local-list";

const RECENT_MAX = 12;

/**
 * Counts a view and remembers the item for "Terakhir dilihat". Runs in the
 * browser, not the server render, so crawlers and the WhatsApp link preview
 * never count.
 */
export default function ItemViewPing({ itemId }: { itemId: string }) {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;

    pushFront(RECENTLY_VIEWED_KEY, itemId, RECENT_MAX);

    const body = JSON.stringify({ itemId });
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/item-view", new Blob([body], { type: "application/json" }));
    } else {
      fetch("/api/item-view", { method: "POST", body, keepalive: true }).catch(() => {});
    }
  }, [itemId]);

  return null;
}
