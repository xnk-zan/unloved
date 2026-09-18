"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import BottomSheet from "@/components/bottom-sheet";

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
        className="inline-flex items-center min-h-[44px] text-xs text-text-secondary hover:text-warning underline underline-offset-2"
      >
        Laporkan Barang
      </button>

      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title={status === "done" ? "Laporan terkirim" : "Laporkan Barang"}
      >
        {status === "done" ? (
          <>
            <p className="text-sm text-text-secondary mb-4">
              Terima kasih, tim admin akan meninjau laporan ini.
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="pressable w-full bg-primary hover:bg-primary-hover text-on-primary font-semibold py-3 rounded-btn transition-colors min-h-[44px]"
            >
              Tutup
            </button>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <label htmlFor="alasan" className="text-sm text-text-secondary block mb-1">
              Alasan pelaporan (barang palsu, calo, konten tidak pantas, dll.)
            </label>
            <textarea
              id="alasan"
              value={alasan}
              onChange={(e) => setAlasan(e.target.value)}
              required
              rows={4}
              className="w-full border border-border rounded-btn p-2.5 text-sm bg-surface text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 mb-3"
            />
            {status === "error" && (
              <p className="text-warning text-sm mb-3">Gagal mengirim laporan, coba lagi.</p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="pressable flex-1 border border-border py-3 rounded-btn text-sm min-h-[44px]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={status === "submitting"}
                className="pressable flex-1 bg-warning text-white font-semibold py-3 rounded-btn text-sm disabled:opacity-60 min-h-[44px]"
              >
                {status === "submitting" ? "Mengirim..." : "Kirim Laporan"}
              </button>
            </div>
          </form>
        )}
      </BottomSheet>
    </>
  );
}
