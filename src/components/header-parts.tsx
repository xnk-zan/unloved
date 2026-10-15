"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import DropdownMenu from "@/components/dropdown-menu";

const NAV = [
  { href: "/", label: "Katalog" },
  { href: "/dicari", label: "Dicari" },
  { href: "/tentang", label: "Tentang" },
];

export function HeaderNav() {
  const pathname = usePathname();
  // The catalogue's left rail carries this navigation; repeating it above is noise.
  if (pathname === "/") return null;

  return (
    <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-1">
      {NAV.map(({ href, label }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`relative inline-flex items-center px-3 min-h-[44px] rounded-btn text-sm font-medium transition-colors ${
              active
                ? "text-text-primary"
                : "text-text-secondary hover:text-text-primary hover:bg-border/30"
            }`}
          >
            {label}
            {active && (
              <span
                aria-hidden="true"
                className="absolute left-3 right-3 bottom-1.5 h-0.5 rounded-full bg-primary-dark"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function AccountMenu({
  name,
  slug,
  avatarUrl,
}: {
  name: string;
  slug: string | null;
  avatarUrl: string | null;
}) {
  const router = useRouter();

  async function signOut() {
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <DropdownMenu
      label="Menu akun"
      className="hidden sm:block"
      triggerClassName="inline-flex items-center gap-1.5 min-h-[44px] pl-1 pr-2 rounded-full hover:bg-border/30 transition-colors aria-expanded:bg-border/40"
      trigger={
        <>
          <span className="relative w-9 h-9 rounded-full overflow-hidden bg-secondary text-text-primary inline-flex items-center justify-center font-heading font-semibold">
            {avatarUrl ? (
              <Image src={avatarUrl} alt="" fill sizes="36px" className="object-cover" />
            ) : (
              name.charAt(0).toUpperCase()
            )}
          </span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M6 9l6 6 6-6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-text-secondary"
            />
          </svg>
        </>
      }
      heading={
        <>
          <p className="font-heading font-semibold text-text-primary truncate">{name}</p>
          <p className="text-xs text-text-secondary">Akun penjual</p>
        </>
      }
      items={[
        { label: "Toko Saya", href: "/profil" },
        { label: "Listing Saya", href: "/listing-saya" },
        ...(slug ? [{ label: "Lihat toko publik", href: `/toko/${slug}` }] : []),
        { label: "Pengaturan", href: "/pengaturan" },
        { label: "Keluar", onSelect: signOut, tone: "danger" as const },
      ]}
    />
  );
}
