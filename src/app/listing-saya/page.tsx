"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { Item, ItemStatus, ShopSection } from "@/lib/types";
import BottomSheet from "@/components/bottom-sheet";
import SwipeRow from "@/components/swipe-row";
import { useToast } from "@/components/toast";
import { formatRupiah, formatTanggal } from "@/lib/format";

const STATUS_LABEL: Record<ItemStatus, { text: string; tone: string }> = {
  tersedia: { text: "Tersedia", tone: "bg-success/20 text-success" },
  terjual: { text: "Terjual", tone: "bg-border/50 text-text-secondary" },
  disembunyikan: { text: "Disembunyikan", tone: "bg-warning/20 text-warning" },
};

// Same status column and same two values as a sell listing — "terjual" isn't
// reused as new data, only relabelled — but "Terjual" read backwards for a
// request ("SOLD" on something you were trying to buy), so a request gets its
// own wording for the two states its own toggle can actually reach.
const WTB_STATUS_LABEL: Record<ItemStatus, { text: string; tone: string }> = {
  tersedia: { text: "Masih Dicari", tone: "bg-success/20 text-success" },
  terjual: { text: "Sudah Dapat", tone: "bg-border/50 text-text-secondary" },
  disembunyikan: STATUS_LABEL.disembunyikan,
};

const MAX_FEATURED = 3;

export default function ListingSayaPage() {
  const supabase = createClient();
  const toast = useToast();
  const [items, setItems] = useState<Item[] | null>(null);
  const [sections, setSections] = useState<ShopSection[]>([]);
  const [buyers, setBuyers] = useState<{ id: string; nama: string }[]>([]);
  const [sellingItem, setSellingItem] = useState<Item | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const [{ data, error }, { data: sectionRows }, { data: buyerRows }] =
      await Promise.all([
        supabase
          .from("items")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("shop_sections")
          .select("id, user_id, nama, position")
          .eq("user_id", user.id)
          .order("position"),
        supabase
          .from("profiles")
          .select("id, nama")
          .neq("id", user.id)
          .order("nama"),
      ]);
    if (error) setError(error.message);
    else setItems(data as Item[]);
    setSections((sectionRows as ShopSection[]) ?? []);
    setBuyers((buyerRows as { id: string; nama: string }[]) ?? []);
  }, [supabase]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount
    load();
  }, [load]);

  async function confirmSold(item: Item, buyerId: string, finalPrice: string) {
    setError("");
    setSaving(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSaving(false);
      setError("Sesi login berakhir, silakan masuk kembali.");
      return;
    }

    const { error: statusError } = await supabase
      .from("items")
      .update({ status: "terjual", featured_rank: null })
      .eq("id", item.id);

    if (statusError) {
      setSaving(false);
      setError(
        statusError.code === "42501"
          ? "Akun kamu sedang dibekukan, jadi listing tidak bisa diubah."
          : `Gagal menandai terjual: ${statusError.message}`,
      );
      return;
    }

    const parsed = Number(finalPrice);
    const { error: saleError } = await supabase.from("sales").insert({
      item_id: item.id,
      seller_id: user.id,
      buyer_id: buyerId || null,
      final_price:
        Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : null,
    });

    setSaving(false);
    setSellingItem(null);

    if (saleError) {
      // the listing is already sold; only the record behind it failed
      toast(
        `Ditandai terjual, tapi catatan penjualannya gagal disimpan: ${saleError.message}`,
        "error",
      );
    } else {
      toast(
        buyerId ? "Terjual. Pembeli bisa menulis ulasan." : "Ditandai terjual.",
      );
    }
    load();
  }

  async function setSection(id: string, sectionId: string | null) {
    setError("");
    setItems(
      (prev) =>
        prev?.map((it) =>
          it.id === id ? { ...it, section_id: sectionId } : it,
        ) ?? null,
    );
    const { error } = await supabase
      .from("items")
      .update({ section_id: sectionId })
      .eq("id", id);
    if (error) {
      toast(`Gagal mengubah etalase: ${error.message}`, "error");
      load();
    }
  }

  async function toggleFeatured(item: Item) {
    setError("");
    const taken = new Set(
      (items ?? [])
        .filter((i) => i.featured_rank !== null)
        .map((i) => i.featured_rank),
    );

    let rank: number | null = null;
    if (item.featured_rank === null) {
      for (let r = 1; r <= MAX_FEATURED; r++) {
        if (!taken.has(r)) {
          rank = r;
          break;
        }
      }
      if (rank === null) {
        toast(
          `Maksimal ${MAX_FEATURED} barang unggulan. Lepas salah satu dulu.`,
          "error",
        );
        return;
      }
    }

    setItems(
      (prev) =>
        prev?.map((it) =>
          it.id === item.id ? { ...it, featured_rank: rank } : it,
        ) ?? null,
    );
    const { error } = await supabase
      .from("items")
      .update({ featured_rank: rank })
      .eq("id", item.id);
    if (error) {
      toast(`Gagal mengubah barang unggulan: ${error.message}`, "error");
      load();
    }
  }

  // Mirrors a sell listing's status without inventing a WTB-only status
  // column: a request only ever toggles between the two states a poster can
  // reach themselves. "Disembunyikan" (admin-only) is left alone here.
  async function toggleWtbStatus(item: Item) {
    const next: ItemStatus = item.status === "tersedia" ? "terjual" : "tersedia";
    setItems((prev) => prev?.map((it) => (it.id === item.id ? { ...it, status: next } : it)) ?? null);
    const { error } = await supabase.from("items").update({ status: next }).eq("id", item.id);
    if (error) {
      toast(`Gagal memperbarui status: ${error.message}`, "error");
      load();
    }
  }

  async function remove(id: string) {
    if (!confirm("Hapus barang ini secara permanen?")) return;
    setError("");
    setItems((prev) => prev?.filter((it) => it.id !== id) ?? null);
    const { error } = await supabase.from("items").delete().eq("id", id);
    if (error) {
      toast(`Gagal menghapus barang: ${error.message}`, "error");
      load();
    }
  }

  // A want-to-buy post is not inventory: it never sells, was never featured,
  // and never belongs on a shop shelf, so it is split out of every sell-side
  // stat and the "mark sold" flow entirely, not just hidden.
  const sellItems = items?.filter((i) => i.kind !== "cari") ?? [];
  const wtbItems = items?.filter((i) => i.kind === "cari") ?? [];
  const active = sellItems.filter((i) => i.status === "tersedia");
  const sold = sellItems.filter((i) => i.status === "terjual");

  return (
    <div className="max-w-6xl mx-auto w-full px-4 md:px-6 lg:px-10 py-8">
      <h1 className="font-heading text-2xl font-semibold mb-2">Listing Saya</h1>

      {sellingItem && (
        <SoldDialog
          item={sellingItem}
          buyers={buyers}
          saving={saving}
          onCancel={() => setSellingItem(null)}
          onConfirm={confirmSold}
        />
      )}

      {error && <p className="text-warning text-sm mb-4">{error}</p>}

      {items === null ? (
        <div className="flex flex-col gap-3 mt-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 skeleton rounded-card" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-text-secondary mb-4">
            Kamu belum punya listing. Yuk mulai jual barang!
          </p>
          <Link
            href="/jual"
            className="inline-flex bg-primary hover:bg-primary-hover text-on-primary font-semibold px-5 py-3 rounded-btn"
          >
            Jual Barang
          </Link>
        </div>
      ) : (
        <>
          {sellItems.length > 0 && (
            <>
              <div className="grid grid-cols-3 gap-3 mb-8">
                <Stat label="Total" value={sellItems.length} />
                <Stat label="Aktif" value={active.length} />
                <Stat label="Terjual" value={sold.length} />
              </div>

              <p className="text-sm text-secondary mb-4">
                Kamu telah menghemat estimasi ~{(sold.length * 2.4).toFixed(1)}{" "}
                kg jejak karbon limbah Purwokerto 🌱
              </p>
            </>
          )}

          {sellItems.length > 0 && (
            <ListingTable
              items={sellItems}
              sections={sections}
              onSetSection={setSection}
              onToggleFeatured={toggleFeatured}
              onSell={setSellingItem}
              onRemove={remove}
            />
          )}

          {sellItems.length > 0 && (
            <div className="flex flex-col gap-3 lg:hidden">
              {sellItems.map((item) => (
                <SwipeRow
                  key={item.id}
                  actions={[
                    ...(item.status === "tersedia"
                      ? [
                          {
                            label: "Terjual",
                            onAction: () => setSellingItem(item),
                          },
                        ]
                      : []),
                    {
                      label: "Hapus",
                      onAction: () => remove(item.id),
                      tone: "danger" as const,
                    },
                  ]}
                >
                  <div className="flex items-center gap-4 bg-surface border border-border rounded-card p-3">
                    <div className="relative w-16 h-16 rounded-btn overflow-hidden shrink-0 bg-border/20">
                      <Image
                        src={item.foto_urls[0]}
                        alt={item.nama_barang}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.nama_barang}</p>
                      <p className="text-sm text-primary-dark font-semibold">
                        {formatRupiah(item.harga)}
                      </p>
                      <span
                        className={`inline-block text-xs px-2 py-0.5 rounded-full mt-1 ${
                          STATUS_LABEL[item.status].tone
                        }`}
                      >
                        {STATUS_LABEL[item.status].text}
                      </span>
                      {item.featured_rank !== null && (
                        <span className="inline-block text-xs px-2 py-0.5 rounded-full mt-1 ml-1 bg-primary/40 text-on-primary font-semibold">
                          Unggulan
                        </span>
                      )}
                      {item.status === "disembunyikan" && (
                        <p className="text-xs text-text-secondary mt-1">
                          Disembunyikan admin karena laporan. Hubungi pengelola
                          UnLoved.
                        </p>
                      )}
                      {item.status === "tersedia" && (
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <label htmlFor={`sec-${item.id}`} className="sr-only">
                            Etalase untuk {item.nama_barang}
                          </label>
                          <select
                            id={`sec-${item.id}`}
                            value={item.section_id ?? ""}
                            onChange={(e) =>
                              setSection(item.id, e.target.value || null)
                            }
                            disabled={sections.length === 0}
                            className="border border-border rounded-btn px-2 py-1.5 text-xs bg-surface text-text-primary min-h-[44px] max-w-[9rem]"
                          >
                            <option value="">
                              {sections.length === 0
                                ? "Belum ada etalase"
                                : "Tanpa etalase"}
                            </option>
                            {sections.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.nama}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => toggleFeatured(item)}
                            className="text-xs font-semibold border border-border px-3 py-2 rounded-btn min-h-[44px] hover:bg-border/30 transition-colors"
                          >
                            {item.featured_rank !== null
                              ? "Lepas unggulan"
                              : "Jadikan unggulan"}
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      <Link
                        href={`/listing-saya/edit/${item.id}`}
                        className="text-xs font-semibold bg-border/40 px-3 py-2 rounded-btn min-h-[44px] flex items-center justify-center"
                      >
                        Edit
                      </Link>
                      {item.status === "tersedia" && (
                        <button
                          onClick={() => setSellingItem(item)}
                          className="text-xs font-semibold bg-secondary/60 px-3 py-2 rounded-btn min-h-[44px]"
                        >
                          Tandai Terjual
                        </button>
                      )}
                      <button
                        onClick={() => remove(item.id)}
                        className="text-xs font-semibold text-warning border border-warning/40 px-3 py-2 rounded-btn min-h-[44px]"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </SwipeRow>
              ))}
            </div>
          )}

          {wtbItems.length > 0 && (
            <div className="mt-8">
              <h2 className="font-heading text-lg font-semibold mb-3">
                Permintaan Saya
              </h2>
              <div className="flex flex-col gap-3">
                {wtbItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 bg-surface border border-border rounded-card p-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.nama_barang}</p>
                      <p className="text-sm text-primary-dark font-semibold">
                        Budget {formatRupiah(item.harga)}
                      </p>
                      <span
                        className={`inline-block text-xs px-2 py-0.5 rounded-full mt-1 ${
                          WTB_STATUS_LABEL[item.status].tone
                        }`}
                      >
                        {WTB_STATUS_LABEL[item.status].text}
                      </span>
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      <Link
                        href={`/dicari/edit/${item.id}`}
                        className="text-xs font-semibold bg-border/40 px-3 py-2 rounded-btn min-h-[44px] flex items-center justify-center"
                      >
                        Edit
                      </Link>
                      {item.status !== "disembunyikan" && (
                        <button
                          onClick={() => toggleWtbStatus(item)}
                          className="text-xs font-semibold bg-secondary/60 px-3 py-2 rounded-btn min-h-[44px]"
                        >
                          {item.status === "tersedia" ? "Sudah Dapat" : "Cari Lagi"}
                        </button>
                      )}
                      <button
                        onClick={() => remove(item.id)}
                        className="text-xs font-semibold text-warning border border-warning/40 px-3 py-2 rounded-btn min-h-[44px]"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function SoldDialog({
  item,
  buyers,
  saving,
  onCancel,
  onConfirm,
}: {
  item: Item;
  buyers: { id: string; nama: string }[];
  saving: boolean;
  onCancel: () => void;
  onConfirm: (item: Item, buyerId: string, finalPrice: string) => void;
}) {
  const [buyerId, setBuyerId] = useState("");
  const [price, setPrice] = useState(String(item.harga));

  return (
    <BottomSheet open onClose={onCancel} title="Tandai terjual">
      <div>
        <p className="text-sm text-text-secondary mb-4">{item.nama_barang}</p>

        <label
          htmlFor="buyer"
          className="text-sm text-text-secondary block mb-1"
        >
          Pembeli
        </label>
        <select
          id="buyer"
          value={buyerId}
          onChange={(e) => setBuyerId(e.target.value)}
          className="w-full border border-border rounded-btn px-3 py-2.5 text-sm bg-surface text-text-primary min-h-[44px] mb-1"
        >
          <option value="">Tidak dicatat</option>
          {buyers.map((b) => (
            <option key={b.id} value={b.id}>
              {b.nama}
            </option>
          ))}
        </select>
        <p className="text-xs text-text-secondary mb-4">
          Kalau kamu pilih pembelinya, dia boleh menulis satu ulasan untuk
          tokomu.
        </p>

        <label
          htmlFor="final-price"
          className="text-sm text-text-secondary block mb-1"
        >
          Harga deal sebenarnya
        </label>
        <input
          id="final-price"
          type="number"
          min={1}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-full border border-border rounded-btn px-3 py-2.5 text-sm bg-surface text-text-primary min-h-[44px] mb-1"
        />
        <p className="text-xs text-text-secondary mb-4">
          Isi harga setelah nego, supaya angka di Toko Saya benar.
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="pressable flex-1 border border-border py-3 rounded-btn text-sm min-h-[44px]"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => onConfirm(item, buyerId, price)}
            className="pressable flex-1 bg-primary hover:bg-primary-hover text-on-primary font-semibold py-3 rounded-btn text-sm disabled:opacity-60 min-h-[44px]"
          >
            {saving ? "Menyimpan..." : "Tandai Terjual"}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-surface border border-border rounded-card p-4 text-center">
      <p className="text-2xl font-heading font-semibold">{value}</p>
      <p className="text-xs text-text-secondary">{label}</p>
    </div>
  );
}

/** Desktop view of the same listings: scannable columns, actions on hover or focus. */
function ListingTable({
  items,
  sections,
  onSetSection,
  onToggleFeatured,
  onSell,
  onRemove,
}: {
  items: Item[];
  sections: ShopSection[];
  onSetSection: (id: string, sectionId: string | null) => void;
  onToggleFeatured: (item: Item) => void;
  onSell: (item: Item) => void;
  onRemove: (id: string) => void;
}) {
  const actionClass =
    "text-xs font-semibold px-3 rounded-btn min-h-[36px] whitespace-nowrap transition-colors";

  return (
    <div className="hidden lg:block overflow-hidden rounded-card border border-border bg-surface">
      <table className="w-full text-sm">
        <caption className="sr-only">Daftar barang yang kamu jual</caption>
        <thead>
          <tr className="text-left text-xs uppercase tracking-wider text-text-secondary border-b border-border">
            <th scope="col" className="py-3 pl-4 font-semibold">
              Barang
            </th>
            <th scope="col" className="py-3 font-semibold">
              Harga
            </th>
            <th scope="col" className="py-3 font-semibold">
              Status
            </th>
            <th scope="col" className="py-3 font-semibold">
              Etalase
            </th>
            <th scope="col" className="py-3 font-semibold">
              Dibuat
            </th>
            <th scope="col" className="py-3 pr-4 text-right font-semibold">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr
              key={item.id}
              className="group border-b border-border last:border-b-0 hover:bg-border/20 focus-within:bg-border/20"
            >
              <td className="py-3 pl-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-12 h-12 rounded-btn overflow-hidden shrink-0 bg-border/20">
                    <Image src={item.foto_urls[0]} alt="" fill sizes="48px" className="object-cover" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium truncate max-w-[18rem]">{item.nama_barang}</p>
                    {item.featured_rank !== null && (
                      <span className="inline-block text-xs px-2 py-0.5 rounded-full mt-0.5 bg-primary/40 text-on-primary font-semibold">
                        Unggulan
                      </span>
                    )}
                  </div>
                </div>
              </td>
              <td className="py-3 font-semibold text-primary-dark whitespace-nowrap">
                {formatRupiah(item.harga)}
              </td>
              <td className="py-3">
                <span
                  className={`inline-block text-xs px-2 py-0.5 rounded-full ${
                    STATUS_LABEL[item.status].tone
                  }`}
                >
                  {STATUS_LABEL[item.status].text}
                </span>
              </td>
              <td className="py-3">
                {item.status === "tersedia" ? (
                  <>
                    <label htmlFor={`tbl-sec-${item.id}`} className="sr-only">
                      Etalase untuk {item.nama_barang}
                    </label>
                    <select
                      id={`tbl-sec-${item.id}`}
                      value={item.section_id ?? ""}
                      onChange={(e) => onSetSection(item.id, e.target.value || null)}
                      disabled={sections.length === 0}
                      className="border border-border rounded-btn px-2 py-1.5 text-xs bg-surface text-text-primary min-h-[36px] max-w-[10rem]"
                    >
                      <option value="">
                        {sections.length === 0 ? "Belum ada etalase" : "Tanpa etalase"}
                      </option>
                      {sections.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nama}
                        </option>
                      ))}
                    </select>
                  </>
                ) : (
                  <span className="text-text-secondary">—</span>
                )}
              </td>
              <td className="py-3 text-text-secondary whitespace-nowrap">
                {formatTanggal(item.created_at)}
              </td>
              <td className="py-3 pr-4">
                <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                  <Link
                    href={`/listing-saya/edit/${item.id}`}
                    className={`${actionClass} inline-flex items-center bg-border/40 hover:bg-border/70`}
                  >
                    Edit
                  </Link>
                  {item.status === "tersedia" && (
                    <>
                      <button
                        type="button"
                        onClick={() => onToggleFeatured(item)}
                        className={`${actionClass} border border-border hover:bg-border/30`}
                      >
                        {item.featured_rank !== null ? "Lepas unggulan" : "Unggulan"}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSell(item)}
                        className={`${actionClass} bg-secondary/60 hover:bg-secondary`}
                      >
                        Terjual
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className={`${actionClass} text-warning border border-warning/40 hover:bg-warning/10`}
                  >
                    Hapus
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
