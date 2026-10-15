"use client";

import { useRouter } from "next/navigation";

/** Re-runs the server render of the current page, for fetch errors shown inline. */
export default function RetryButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => router.refresh()}
      className="pressable mt-4 inline-flex items-center justify-center px-5 rounded-btn border border-border bg-surface text-sm font-semibold text-text-primary hover:bg-secondary transition-colors min-h-[44px]"
    >
      Coba lagi
    </button>
  );
}
