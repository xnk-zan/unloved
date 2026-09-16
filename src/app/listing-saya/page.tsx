"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { Item, ItemStatus, ShopSection } from "@/lib/types";
import { formatRupiah } from "@/lib/format";

const STATUS_LABEL: Record<ItemStatus, { text: string; tone: string }> = {
  tersedia: { text: "Tersedia", tone: "bg-success/20 text-success" },
  terjual: { text: "Terjual", tone: "bg-border/50 text-text-secondary" },
  disembunyikan: { text: "Disembunyikan", tone: "bg-warning/20 text-warning" },
};

const MAX_FEATURED = 3;

export default function ListingSayaPage() {
  const supabase = createClient();
  const [items, setItems] = useState<Item[] | null>(null);
  const [sections, setSections] = useState<ShopSection[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const [{ data, error }, { data: sectionRows }] = await Promise.all([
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
    ]);
    if (error) setError(error.message);
    else setItems(data as Item[]);
    setSections((sectionRows as ShopSection[]) ?? []);
  }, [supabase]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount
    load();
  }, [load]);

  async function markSold(id: string) {
    setError("");
    setItems((prev) => prev?.map((it) => (it.id === id ? { ...it, status: "terjual" } : it)) ?? null);
    const { error } = await supabase.from("items").update({ status: "terjual" }).eq("id", id);
    if (error) {
      setError(
        error.code === "42501"
          ? "Akun kamu sedang dibekukan, jadi listing tidak bisa diubah."
          : `Gagal menandai terjual: ${error.message}`
      );
      load();
    }
  }

  async function setSection(id: string, sectionId: string | null) {
    setError("");
    setItems((prev) => prev?.map((it) => (it.id === id ? { ...it, section_id: sectionId } : it)) ?? null);
    const { error } = await supabase.from("items").update({ section_id: sectionId }).eq("id", id);
    if (error) {
      setError(`Gagal mengubah etalase: ${error.message}`);
      load();
    }
  }

  async function toggleFeatured(item: Item) {
    setError("");
    const taken = new Set(
      (items ?? []).filter((i) => i.featured_rank !== null).map((i) => i.featured_rank)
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
        setError(`Maksimal ${MAX_FEATURED} barang unggulan. Lepas salah satu dulu.`);
        return;
      }
    }

    setItems((prev) => prev?.map((it) => (it.id === item.id ? { ...it, featured_rank: rank } : it)) ?? null);
    const { error } = await supabase.from("items").update({ featured_rank: rank }).eq("id", item.id);
    if (error) {
      setError(`Gagal mengubah barang unggulan: ${error.message}`);
      load();
    }
  }

  async function remove(id: string) {
    if (!confirm("Hapus barang ini secara permanen?")) return;
    setError("");
    setItems((prev) => prev?.filter((it) => it.id !== id) ?? null);
    const { error } = await supabase.from("items").delete().eq("id", id);
    if (error) {
      setError(`Gagal menghapus barang: ${error.message}`);
      load();
    }
  }

  const active = items?.filter((i) => i.status === "tersedia") ?? [];
  const sold = items?.filter((i) => i.status === "terjual") ?? [];

  return (
    <div className="max-w-4xl mx-auto w-full px-4 md:px-6 lg:px-10 py-8">
      <h1 className="font-heading text-2xl font-semibold mb-2">Listing Saya</h1>

      {error && <p className="text-warning text-sm mb-4">{error}</p>}

      {items === null ? (
        <div className="flex flex-col gap-3 mt-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 skeleton rounded-card" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-text-secondary mb-4">Kamu belum punya listing. Yuk mulai jual barang!</p>
          <Link
            href="/jual"
            className="inline-flex bg-primary hover:bg-primary-hover text-on-primary font-semibold px-5 py-3 rounded-btn"
          >
            Jual Barang
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3 mb-8">
            <Stat label="Total" value={items.length} />
            <Stat label="Aktif" value={active.length} />
            <Stat label="Terjual" value={sold.length} />
          </div>

          <p className="text-sm text-secondary mb-4">
            Kamu telah menghemat estimasi ~{(sold.length * 2.4).toFixed(1)} kg jejak karbon limbah
            Purwokerto 🌱
          </p>

          <div className="flex flex-col gap-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 bg-surface border border-border rounded-card p-3"
              >
                <div className="relative w-16 h-16 rounded-btn overflow-hidden shrink-0 bg-border/20">
                  <Image src={item.foto_urls[0]} alt={item.nama_barang} fill className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{item.nama_barang}</p>
                  <p className="text-sm text-primary-dark font-semibold">{formatRupiah(item.harga)}</p>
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
                      Disembunyikan admin karena laporan. Hubungi pengelola UnLoved.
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
                        onChange={(e) => setSection(item.id, e.target.value || null)}
                        disabled={sections.length === 0}
                        className="border border-border rounded-btn px-2 py-1.5 text-xs bg-surface text-text-primary min-h-[44px] max-w-[9rem]"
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
                      <button
                        type="button"
                        onClick={() => toggleFeatured(item)}
                        className="text-xs font-semibold border border-border px-3 py-2 rounded-btn min-h-[44px] hover:bg-border/30 transition-colors"
                      >
                        {item.featured_rank !== null ? "Lepas unggulan" : "Jadikan unggulan"}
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
                      onClick={() => markSold(item.id)}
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
            ))}
          </div>
        </>
      )}
    </div>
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
