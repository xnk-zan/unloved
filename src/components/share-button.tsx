"use client";

import { useState } from "react";

export default function ShareButton({
  path,
  title,
  kind = "Toko",
  className = "",
}: {
  path: string;
  title: string;
  kind?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = `${window.location.origin}${path}`;

    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // dismissed, or the browser rejected it — fall through to copying
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(`Salin tautan ${kind.toLowerCase()} ini:`, url);
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className={
        className ||
        "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-btn border border-border text-sm font-medium text-text-primary hover:bg-border/30 transition-colors min-h-[44px]"
      }
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3v12M12 3L8 7M12 3l4 4M5 14v4.5A1.5 1.5 0 006.5 20h11a1.5 1.5 0 001.5-1.5V14"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {copied ? "Tautan disalin" : `Bagikan ${kind}`}
    </button>
  );
}
