"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Item } from "@/lib/types";
import { formatRupiah, sellerLabel, timeAgo, toWhatsAppNumber, waItemMessage } from "@/lib/format";
import VerifiedBadge from "@/components/verified-badge";
import BottomSheet from "@/components/bottom-sheet";
import DropdownMenu, { type MenuEntry } from "@/components/dropdown-menu";
import ShopStatusBadge from "@/components/shop-status-badge";
import SaveButton from "@/components/save-button";
import { useFavorites } from "@/components/favorites-provider";
import { tapFeedback } from "@/lib/haptics";
import { shopStatus } from "@/lib/shop-hours";

export default function ItemCard({ item }: { item: Item }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const sellerName = sellerLabel(item.profiles);
  const status = shopStatus(item.profiles ?? {});
  const sold = item.status === "terjual";
  // Faculty first: buyers meet sellers on campus, so "FEB" says more than a regency.
  const place = item.profiles?.fakultas || item.profiles?.kabupaten;
  const views = item.view_count ?? 0;
  const soldBySeller = item.profiles?.sold_count ?? 0;
  const favorites = useFavorites();
  const saved = favorites.ids.has(item.id);

  // contextmenu is what a long press already fires on Android and iOS, so the
  // platform does the timing; a hand-rolled timer would fight it.
  function openMenu(e: React.MouseEvent) {
    // A mouse keeps the browser's own right-click menu; desktop has the "⋯"
    // button instead, so hijacking it would only take away "open in new tab".
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    e.preventDefault();
    tapFeedback(12);
    setMenuOpen(true);
  }

  async function share() {
    const url = `${window.location.origin}/u/${item.short_code}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: item.nama_barang, url });
        setMenuOpen(false);
        return;
      } catch {
        // dismissed — fall through to copying
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Salin tautan barang ini:", url);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/u/${item.short_code}`);
    } catch {
      window.prompt("Salin tautan barang ini:", `${window.location.origin}/u/${item.short_code}`);
    }
  }

  const menuItems: MenuEntry[] = [
    { label: "Lihat detail", href: `/u/${item.short_code}` },
    ...(sold
      ? []
      : [
          {
            label: "Chat via WhatsApp",
            href: `https://wa.me/${toWhatsAppNumber(item.wa)}?text=${encodeURIComponent(
              waItemMessage(sellerName, item.nama_barang, item.harga)
            )}`,
            external: true,
          },
        ]),
    { label: "Salin tautan", onSelect: copyLink },
  ];

  return (
    <div className="relative group/card">
      <Link
        href={`/u/${item.short_code}`}
        onContextMenu={openMenu}
        // Otherwise the link's name is every badge and line run together
        // ("BaruRp 130.000Kaos…"); this reads in the order a buyer decides.
        aria-label={`${item.nama_barang}, ${formatRupiah(item.harga)}, ${item.kondisi}${
          sold ? ", terjual" : ""
        }${place ? `, ${place}` : ""}`}
        className="group flex flex-col bg-surface rounded-card overflow-hidden border border-border shadow-soft transition-[box-shadow,transform] duration-[260ms] ease-[var(--ease-standard)] hover:shadow-lift hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 [-webkit-touch-callout:none]"
      >
        {/* Square frame on a neutral backdrop: seller photos arrive in every
            ratio, and one fixed shape is what makes the grid read as orderly. */}
        <div className="relative w-full aspect-square bg-secondary overflow-hidden">
          <Image
            src={item.foto_urls[0]}
            alt={item.nama_barang}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 20vw"
            className={`object-cover transition-transform duration-500 ease-[var(--ease-standard)] group-hover:scale-[1.04] motion-reduce:group-hover:scale-100 ${
              sold ? "opacity-55" : ""
            }`}
          />
          <span className="absolute top-2.5 left-2.5">
            {/* A sold item's opening hours are beside the point. */}
            {sold ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-surface/90 backdrop-blur-sm text-text-primary">
                Terjual
              </span>
            ) : (
              <ShopStatusBadge status={status} onPhoto />
            )}
          </span>
          <span className="absolute bottom-2.5 left-2.5 bg-surface/90 backdrop-blur-sm text-text-primary px-2 py-0.5 rounded-md text-[11px] font-medium">
            {item.kondisi}
          </span>
        </div>
        <div className="p-3 flex flex-col">
          <p className="text-base font-bold text-primary-dark tabular-nums">
            {formatRupiah(item.harga)}
          </p>
          <h3 className="mt-0.5 text-sm font-normal text-text-primary leading-snug line-clamp-2 min-h-[2.5em] group-hover:underline underline-offset-2 decoration-border">
            {item.nama_barang}
          </h3>
          <p className="mt-2 text-xs text-text-secondary flex items-center gap-1 min-w-0">
            <span className="truncate" suppressHydrationWarning>
              {place ? `${place} · ` : ""}
              {timeAgo(item.created_at)}
            </span>
            {views > 0 && (
              <span className="shrink-0 inline-flex items-center gap-0.5" title={`Dilihat ${views} kali`}>
                <span aria-hidden="true">·</span>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                <span className="sr-only">Dilihat</span>
                {views}
              </span>
            )}
          </p>
          {item.profiles && (
            <p className="mt-1 text-xs text-text-secondary flex items-center gap-1 min-w-0">
              <span className="truncate">{sellerName}</span>
              {item.profiles.email_verified_at && <VerifiedBadge />}
              {soldBySeller > 0 && (
                <span className="shrink-0 whitespace-nowrap">· Terjual {soldBySeller}</span>
              )}
            </p>
          )}
        </div>
      </Link>

      {/* Sibling of the link, never inside it: a button nested in an anchor is
          invalid and would navigate on every menu click. Pointer-only devices. */}
      <SaveButton
        itemId={item.id}
        itemName={item.nama_barang}
        className="absolute top-0.5 right-0.5 z-10"
      />

      <DropdownMenu
        label={`Aksi untuk ${item.nama_barang}`}
        className="hidden [@media(hover:hover)]:block absolute top-12 right-2.5 z-10 opacity-0 group-hover/card:opacity-100 focus-within:opacity-100 transition-opacity"
        triggerClassName="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface/90 backdrop-blur-sm text-text-primary shadow-soft hover:bg-surface"
        trigger={
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="1.7" />
            <circle cx="12" cy="12" r="1.7" />
            <circle cx="19" cy="12" r="1.7" />
          </svg>
        }
        items={menuItems}
      />

      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title={item.nama_barang}>
        <div className="flex flex-col gap-2">
          <Link
            href={`/u/${item.short_code}`}
            onClick={() => setMenuOpen(false)}
            className="pressable w-full text-left px-4 py-3 rounded-btn border border-border text-sm font-medium text-text-primary min-h-[44px] flex items-center"
          >
            Lihat detail barang
          </Link>

          {!sold && (
            <a
              href={`https://wa.me/${toWhatsAppNumber(item.wa)}?text=${encodeURIComponent(
                waItemMessage(sellerName, item.nama_barang, item.harga)
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="pressable w-full text-left px-4 py-3 rounded-btn bg-whatsapp text-whatsapp-ink text-sm font-semibold min-h-[44px] flex items-center"
            >
              Chat penjual via WhatsApp
            </a>
          )}

          <button
            type="button"
            onClick={() => favorites.toggle(item.id)}
            className="pressable w-full text-left px-4 py-3 rounded-btn border border-border text-sm font-medium text-text-primary min-h-[44px] flex items-center"
          >
            {saved ? "Hapus dari simpanan" : "Simpan barang"}
          </button>

          <button
            type="button"
            onClick={share}
            className="pressable w-full text-left px-4 py-3 rounded-btn border border-border text-sm font-medium text-text-primary min-h-[44px] flex items-center"
          >
            {copied ? "Tautan disalin" : "Bagikan barang"}
          </button>
        </div>
      </BottomSheet>
    </div>
  );
}
