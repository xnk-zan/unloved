"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { tapFeedback } from "@/lib/haptics";
import MoreSheet from "@/components/more-sheet";

const TABS = [
  { href: "/", label: "Katalog", icon: HomeIcon },
  { href: "/cari", label: "Cari", icon: SearchIcon },
  { href: "/jual", label: "Jual", icon: SellIcon },
  { href: "/profil", label: "Toko Saya", icon: ShopIcon },
] as const;

export default function BottomNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  function handleTap(href: string, isActive: boolean, e: React.MouseEvent) {
    tapFeedback();
    // Re-tapping the current tab scrolls to top, the way native tab bars do.
    if (isActive) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <>
      <nav
        aria-label="Navigasi utama"
        className="glass sm:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-border/60 pb-safe
                   data-[platform=android]:border-t-2"
      >
        <ul className="flex items-stretch justify-around gap-2 px-2">
          {TABS.map((tab) => {
            const isActive =
              tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
            const Icon = tab.icon;

            return (
              <li key={tab.href} className="flex-1">
                <Link
                  href={tab.href}
                  onClick={(e) => handleTap(tab.href, isActive, e)}
                  aria-current={isActive ? "page" : undefined}
                  className={`pressable flex flex-col items-center justify-center gap-0.5 min-h-[56px] rounded-btn
                    ${isActive ? "text-primary-dark" : "text-text-secondary"}`}
                >
                  <Icon active={isActive} />
                  <span className="text-[11px] font-medium leading-none">{tab.label}</span>
                </Link>
              </li>
            );
          })}
          <li className="flex-1">
            <button
              type="button"
              onClick={() => {
                tapFeedback();
                setMoreOpen(true);
              }}
              aria-haspopup="dialog"
              aria-expanded={moreOpen}
              className="pressable w-full flex flex-col items-center justify-center gap-0.5 min-h-[56px] rounded-btn text-text-secondary"
            >
              <MoreIcon />
              <span className="text-[11px] font-medium leading-none">Lainnya</span>
            </button>
          </li>
        </ul>
      </nav>

      <MoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} />
    </>
  );
}

/* One family, one stroke width, filled only to mark the active tab. */
function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <path
        d="M4 10.5L12 4l8 6.5V19a1 1 0 01-1 1h-4v-5H9v5H5a1 1 0 01-1-1v-8.5z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.18 : 0}
      />
    </svg>
  );
}

function SearchIcon({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <circle
        cx="11"
        cy="11"
        r="6.5"
        stroke="currentColor"
        strokeWidth="1.8"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.18 : 0}
      />
      <path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function SellIcon({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <path
        d="M4 12.5V5a1 1 0 011-1h7.5L20 11.5 12.5 19 4 12.5z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.18 : 0}
      />
      <circle cx="8.5" cy="8.5" r="1.4" fill="currentColor" />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <circle cx="5" cy="12" r="1.8" fill="currentColor" />
      <circle cx="12" cy="12" r="1.8" fill="currentColor" />
      <circle cx="19" cy="12" r="1.8" fill="currentColor" />
    </svg>
  );
}

function ShopIcon({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <path
        d="M4 9h16l-1 10a1 1 0 01-1 .9H6a1 1 0 01-1-.9L4 9zM4 9l1.5-4.5h13L20 9"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.18 : 0}
      />
      <path d="M9 13h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
