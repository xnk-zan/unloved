import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SearchBar from "@/components/search-bar";
import ThemeToggle from "@/components/theme-toggle";
import HeaderShell from "@/components/header-shell";
import OtterMascot from "@/components/otter-mascot";
import { AccountMenu, HeaderNav } from "@/components/header-parts";

export default async function Header() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = user
    ? await supabase
        .from("profiles")
        .select("nama, shop_name, slug, avatar_url")
        .eq("id", user.id)
        .maybeSingle()
    : { data: null };

  return (
    <HeaderShell>
      <div className="hidden sm:block bg-border/20 py-1 text-center border-b border-border/40">
        <p className="text-xs font-medium text-text-secondary">
          Platform kurasi barang preloved &amp; karya mahasiswa Unsoed • Khusus civitas akademika
        </p>
      </div>
      <div className="h-16 container-wide flex items-center gap-4 lg:gap-6">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <OtterMascot size={36} />
          <span className="flex flex-col">
            <span className="font-heading text-xl font-semibold text-text-primary leading-tight">
              UnLoved
            </span>
            <span className="text-[11px] tracking-wider uppercase text-text-secondary">
              Unsoed Preloved
            </span>
          </span>
        </Link>

        <HeaderNav />

        <div className="hidden md:flex flex-1 justify-center">
          <div className="w-full max-w-xl">
            <SearchBar shortcut />
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0 ml-auto md:ml-0">
          {/* Between the tab bar (gone at sm) and the header search (from md)
              there would otherwise be no way to search at all. */}
          <Link
            href="/cari"
            aria-label="Cari barang"
            className="hidden sm:inline-flex md:hidden items-center justify-center w-11 h-11 rounded-btn text-text-secondary hover:bg-border/40 transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
              <path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </Link>
          <ThemeToggle />
          {/* The tab bar owns these on mobile; repeating them just crowds the header. */}
          <Link
            href="/jual"
            className="hidden sm:inline-flex items-center gap-1.5 bg-primary hover:bg-primary-hover text-on-primary font-semibold text-sm px-4 py-2.5 rounded-btn shadow-soft transition-colors duration-200 min-h-[44px] mx-1"
          >
            + Jual Barang
          </Link>
          {user ? (
            <AccountMenu
              name={profile?.shop_name || profile?.nama || user.email || "Akun"}
              slug={profile?.slug ?? null}
              avatarUrl={profile?.avatar_url ?? null}
            />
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
