"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ReportModal({ itemId }: { itemId: string }) {
  const [open, setOpen] = useState(false);
  const [alasan, setAlasan] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!alasan.trim()) return;
    setStatus("submitting");
    const { error } = await supabase.from("reports").insert({ item_id: itemId, alasan: alasan.trim() });
    setStatus(error ? "error" : "done");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-xs text-text-secondary hover:text-warning underline underline-offset-2"
      >
        Laporkan Barang
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-title"
        >
          <div className="bg-surface rounded-card p-6 max-w-sm w-full shadow-soft">
            {status === "done" ? (
              <>
                <h2 id="report-title" className="font-heading text-lg mb-2">
                  Laporan terkirim
                </h2>
                <p className="text-sm text-text-secondary mb-4">
                  Terima kasih, tim admin akan meninjau laporan ini.
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="w-full bg-primary hover:bg-primary-hover text-on-primary font-semibold py-2.5 rounded-btn transition-colors"
                >
                  Tutup
                </button>
              </>
            ) : (
              <form onSubmit={handleSubmit}>
                <h2 id="report-title" className="font-heading text-lg mb-2">
                  Laporkan Barang
                </h2>
                <label htmlFor="alasan" className="text-sm text-text-secondary block mb-1">
                  Alasan pelaporan (barang palsu, calo, konten tidak pantas, dll.)
                </label>
                <textarea
                  id="alasan"
                  value={alasan}
                  onChange={(e) => setAlasan(e.target.value)}
                  required
                  rows={4}
                  className="w-full border border-border rounded-btn p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 mb-3"
                />
                {status === "error" && (
                  <p className="text-warning text-sm mb-3">Gagal mengirim laporan, coba lagi.</p>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="flex-1 border border-border py-2.5 rounded-btn text-sm"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="flex-1 bg-warning text-white font-semibold py-2.5 rounded-btn text-sm disabled:opacity-60"
                  >
                    {status === "submitting" ? "Mengirim..." : "Kirim Laporan"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
