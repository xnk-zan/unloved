import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SearchBar from "@/components/search-bar";
import SignOutButton from "@/components/sign-out-button";
import ThemeToggle from "@/components/theme-toggle";
import HeaderShell from "@/components/header-shell";
import OtterMascot from "@/components/otter-mascot";

export default async function Header() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <HeaderShell>
      <div className="hidden sm:block bg-border/20 py-1 text-center border-b border-border/40">
        <p className="text-xs font-medium text-text-secondary">
          Platform kurasi barang preloved &amp; karya mahasiswa Unsoed • Khusus civitas akademika
        </p>
      </div>
      <div className="h-16 max-w-[1200px] mx-auto px-4 md:px-6 lg:px-10 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <OtterMascot size={36} />
          <span className="flex flex-col">
            <span className="font-heading text-xl font-semibold text-text-primary leading-tight">
              UnLoved
            </span>
            <span className="text-[11px] tracking-wider uppercase text-text-secondary">
              Marketplace Mahasiswa
            </span>
          </span>
        </Link>

        <div className="hidden md:flex flex-1 max-w-md">
          <SearchBar />
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <ThemeToggle />
          {/* The tab bar owns these on mobile; repeating them just crowds the header. */}
          <Link
            href="/jual"
            className="hidden sm:inline-flex items-center gap-1.5 bg-primary hover:bg-primary-hover text-on-primary font-semibold text-sm px-4 py-2.5 rounded-btn shadow-soft transition-colors duration-200 min-h-[44px]"
          >
            + Jual Barang
          </Link>
          {user ? (
            <>
              <Link
                href="/listing-saya"
                className="hidden sm:inline-flex items-center px-3 py-2.5 rounded-btn text-sm text-text-secondary hover:bg-border/30 transition-colors min-h-[44px]"
              >
                Listing Saya
              </Link>
              <Link
                href="/profil"
                className="hidden sm:inline-flex items-center px-3 py-2.5 rounded-btn text-sm text-text-secondary hover:bg-border/30 transition-colors min-h-[44px]"
              >
                Profil
              </Link>
              <SignOutButton />
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center px-3 py-2.5 rounded-btn text-sm font-medium text-text-primary hover:bg-border/30 transition-colors min-h-[44px]"
            >
              Masuk
            </Link>
          )}
        </div>
      </div>
    </HeaderShell>
  );
}
