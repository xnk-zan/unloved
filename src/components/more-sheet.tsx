"use client";

import Link from "next/link";
import BottomSheet from "@/components/bottom-sheet";
import { tapFeedback } from "@/lib/haptics";

const LINKS = [
  { href: "/disimpan", label: "Disimpan" },
  { href: "/tentang", label: "Tentang UnLoved" },
  { href: "/dicari", label: "Barang Dicari" },
  { href: "/install", label: "Install Aplikasi" },
  { href: "/syarat-dan-ketentuan", label: "Syarat & Ketentuan" },
] as const;

export default function MoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Lainnya">
      <ul className="flex flex-col">
        {LINKS.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              onClick={() => {
                tapFeedback();
                onClose();
              }}
              className="pressable flex items-center min-h-[48px] text-sm font-medium text-text-primary border-b border-border/60 last:border-b-0"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-center text-xs text-text-secondary pt-5">
        © {new Date().getFullYear()} UnLoved • Inisiatif Mahasiswa Universitas Jenderal Soedirman
      </p>
    </BottomSheet>
  );
}
