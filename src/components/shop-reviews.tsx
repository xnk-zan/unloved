"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatTanggal } from "@/lib/format";
import { AuthAlert } from "@/components/auth-ui";
import type { Review } from "@/lib/types";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} dari 5 bintang`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill={n <= rating ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.6"
          className={n <= rating ? "text-primary-dark" : "text-text-secondary"}
        >
          <path
            d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.7l5.9-.9L12 3.5z"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  );
}

export default function ShopReviews({
  reviews,
  isOwner,
}: {
  reviews: Review[];
  isOwner: boolean;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [replyFor, setReplyFor] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reported, setReported] = useState<string[]>([]);

  async function reportReview(id: string) {
    const alasan = window.prompt("Kenapa ulasan ini dilaporkan?");
    if (!alasan?.trim()) return;

    setError("");
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error: reportError } = await supabase
      .from("reports")
      .insert({ review_id: id, reporter_id: user?.id ?? null, alasan: alasan.trim() });

    if (reportError) {
      setError(`Gagal mengirim laporan: ${reportError.message}`);
      return;
    }
    setReported((prev) => [...prev, id]);
  }

  if (reviews.length === 0) return null;

  const average = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

  async function saveReply(id: string) {
    setBusy(true);
    setError("");
    const { error: updateError } = await supabase
      .from("reviews")
      .update({ seller_reply: reply.trim() || null })
      .eq("id", id);
    setBusy(false);
    if (updateError) {
      setError(`Gagal menyimpan balasan: ${updateError.message}`);
      return;
    }
    setReplyFor(null);
    setReply("");
    router.refresh();
  }

  return (
    <section className="mb-8">
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <h2 className="font-heading text-xl font-semibold text-text-primary">Ulasan Pembeli</h2>
        <span className="inline-flex items-center gap-2 text-sm text-text-secondary">
          <Stars rating={Math.round(average)} />
          {average.toFixed(1)} dari {reviews.length} ulasan
        </span>
      </div>

      <ul className="flex flex-col gap-3">
        {reviews.map((r) => (
          <li key={r.id} className="bg-surface border border-border rounded-card p-4">
            <div className="flex items-center gap-2 flex-wrap">
              <Stars rating={r.rating} />
              <span className="text-sm font-medium text-text-primary">
                {r.profiles?.shop_name?.trim() || r.profiles?.nama || "Pembeli"}
              </span>
              <span className="text-xs text-text-secondary">{formatTanggal(r.created_at)}</span>
            </div>

            {r.body && (
              <p className="text-text-primary mt-2 leading-relaxed whitespace-pre-wrap">{r.body}</p>
            )}

            {r.seller_reply && (
              <div className="mt-3 border-l-2 border-border pl-3">
                <p className="text-xs font-medium text-text-secondary">Balasan penjual</p>
                <p className="text-sm text-text-primary mt-0.5 whitespace-pre-wrap">
                  {r.seller_reply}
                </p>
              </div>
            )}

            <div className="mt-3 flex items-center gap-4 flex-wrap">
              {isOwner && !r.seller_reply && replyFor !== r.id && (
                <button
                  type="button"
                  onClick={() => {
                    setReplyFor(r.id);
                    setReply("");
                  }}
                  className="text-sm font-medium text-primary-dark underline underline-offset-4 min-h-[44px]"
                >
                  Balas
                </button>
              )}
              <button
                type="button"
                onClick={() => reportReview(r.id)}
                disabled={reported.includes(r.id)}
                className="text-xs text-text-secondary hover:text-warning underline underline-offset-2 disabled:no-underline min-h-[44px]"
              >
                {reported.includes(r.id) ? "Sudah dilaporkan" : "Laporkan ulasan"}
              </button>
            </div>{" "}

            {isOwner && replyFor === r.id && (
              <div className="mt-3 flex flex-col gap-2">
                <label htmlFor={`reply-${r.id}`} className="sr-only">
                  Balasan untuk ulasan ini
                </label>
                <textarea
                  id={`reply-${r.id}`}
                  rows={2}
                  maxLength={500}
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Terima kasih sudah mampir!"
                  className="w-full border border-border rounded-btn px-3 py-2.5 text-sm bg-surface text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => saveReply(r.id)}
                    className="bg-primary hover:bg-primary-hover text-on-primary font-semibold py-2 px-4 rounded-btn text-sm disabled:opacity-60 min-h-[44px]"
                  >
                    {busy ? "Menyimpan..." : "Kirim Balasan"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyFor(null)}
                    className="border border-border py-2 px-4 rounded-btn text-sm min-h-[44px]"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>

      {error && (
        <div className="mt-3">
          <AuthAlert>{error}</AuthAlert>
        </div>
      )}
    </section>
  );
}
