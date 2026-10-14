"use client";

import { useRouter } from "next/navigation";

const ONE_YEAR = 60 * 60 * 24 * 365;

export default function HeroDismiss() {
  const router = useRouter();

  function dismiss() {
    // A cookie rather than localStorage so the server can skip rendering the
    // band entirely on later visits, with no flash before it hides.
    document.cookie = `ul_hero_off=1; path=/; max-age=${ONE_YEAR}; samesite=lax`;
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={dismiss}
      aria-label="Tutup pengantar"
      className="absolute top-3 right-3 inline-flex items-center justify-center w-11 h-11 rounded-btn text-text-secondary hover:bg-border/40 transition-colors"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M7 7l10 10M17 7L7 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </button>
  );
}
