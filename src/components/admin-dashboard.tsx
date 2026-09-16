"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Item, Report } from "@/lib/types";
import { formatRupiah } from "@/lib/format";

export default function AdminDashboard({
  stats,
  items: initialItems,
  reports: initialReports,
}: {
  stats: { active: number; sold: number; reports: number };
  items: Item[];
  reports: Report[];
}) {
  const supabase = createClient();
  const [items, setItems] = useState(initialItems);
  const [reports, setReports] = useState(initialReports);

  async function takeDown(id: string) {
    if (!confirm("Hapus barang ini dari katalog?")) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
    await supabase.from("items").delete().eq("id", id);
  }

  async function resolveReport(id: string) {
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status: "selesai" } : r)));
    await supabase.from("reports").update({ status: "selesai" }).eq("id", id);
  }

  return (
    <div className="max-w-5xl mx-auto w-full px-4 md:px-6 lg:px-10 py-8">
      <h1 className="font-heading text-2xl font-semibold mb-6">Panel Admin Moderasi</h1>

      <div className="grid grid-cols-3 gap-3 mb-10">
        <Stat label="Listing Aktif" value={stats.active} />
        <Stat label="Terjual" value={stats.sold} />
        <Stat label="Laporan Baru" value={stats.reports} />
      </div>

      <section className="mb-10">
        <h2 className="font-heading text-lg font-semibold mb-3">Antrian Laporan</h2>
        {reports.length === 0 ? (
          <p className="text-text-secondary text-sm">Tidak ada laporan masuk.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {reports.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-4 bg-surface border border-border rounded-card p-3"
              >
                <div className="min-w-0">
                  <p className="font-medium truncate">{r.items?.nama_barang ?? "Barang dihapus"}</p>
                  <p className="text-sm text-text-secondary truncate">{r.alasan}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      r.status === "selesai" ? "bg-success/20 text-success" : "bg-warning/20 text-warning"
                    }`}
                  >
                    {r.status}
                  </span>
                  {r.status !== "selesai" && (
                    <button
                      onClick={() => resolveReport(r.id)}
                      className="text-xs font-semibold bg-secondary/60 px-3 py-2 rounded-btn min-h-[44px]"
                    >
                      Tandai Selesai
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-heading text-lg font-semibold mb-3">Semua Listing</h2>
        <div className="flex flex-col gap-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 bg-surface border border-border rounded-card p-3"
            >
              <div className="min-w-0">
                <p className="font-medium truncate">{item.nama_barang}</p>
                <p className="text-sm text-primary-dark font-semibold">{formatRupiah(item.harga)}</p>
              </div>
              <button
                onClick={() => takeDown(item.id)}
                className="text-xs font-semibold text-warning border border-warning/40 px-3 py-2 rounded-btn min-h-[44px] shrink-0"
              >
                Take Down
              </button>
            </div>
          ))}
        </div>
      </section>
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
