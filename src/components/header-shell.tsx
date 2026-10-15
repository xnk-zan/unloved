"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { tapFeedback } from "@/lib/haptics";

/** Pages that are a tab destination — everything else is somewhere you go "into". */
const ROOT_PATHS = new Set(["/", "/cari", "/jual", "/profil"]);

export default function HeaderShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  const isInnerPage = !ROOT_PATHS.has(pathname);

  useEffect(() => {
    // Reading scrollY on every frame of a scroll is what makes this feel
    // attached to the finger; rAF keeps it off the scroll handler's critical path.
    let frame = 0;

    function onScroll() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        const goingDown = y > lastY.current;
        // Ignore the rubber-band region at the very top, and tiny jitters.
        if (Math.abs(y - lastY.current) > 6 && y > 80) setHidden(goingDown);
        else if (y <= 80) setHidden(false);
        lastY.current = y;
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      className={`bg-surface fixed top-0 left-0 right-0 z-50 border-b border-border pt-safe
        transition-transform duration-[260ms] ease-[var(--ease-standard)]
        ${hidden ? "-translate-y-full sm:translate-y-0" : "translate-y-0"}`}
    >
      {isInnerPage && (
        <div className="sm:hidden flex items-center h-14 px-2">
          <button
            type="button"
            onClick={() => {
              tapFeedback();
              router.back();
            }}
            className="pressable inline-flex items-center gap-1 h-11 px-3 rounded-btn text-text-primary font-medium"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M15 5l-7 7 7 7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Kembali
          </button>
        </div>
      )}
      <div className={isInnerPage ? "hidden sm:block" : ""}>{children}</div>
    </header>
  );
}
