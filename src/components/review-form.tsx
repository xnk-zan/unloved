"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AuthAlert } from "@/components/auth-ui";

export default function ReviewForm({
  saleId,
  sellerId,
  itemName,
  shopName,
}: {
  saleId: string;
  sellerId: string;
  itemName: string;
  shopName: string;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (rating < 1) {
      setError("Pilih bintangnya dulu ya.");
      return;
    }

    setBusy(true);
    setError("");

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setBusy(false);
      setError("Sesi login berakhir, silakan masuk kembali.");
      return;
    }

    const { error: insertError } = await supabase.from("reviews").insert({
      sale_id: saleId,
      seller_id: sellerId,
      buyer_id: user.id,
      rating,
      body: body.trim() || null,
    });

    setBusy(false);
    if (insertError) {
      setError(`Gagal mengirim ulasan: ${insertError.message}`);
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="border border-border rounded-btn p-4 flex flex-col gap-3">
      <div>
        <p className="font-medium text-text-primary">{itemName}</p>
        <p className="text-sm text-text-secondary">dari {shopName}</p>
      </div>

      <fieldset className="flex items-center gap-1">
        <legend className="sr-only">Beri nilai untuk {shopName}</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            aria-label={`${n} dari 5 bintang`}
            aria-pressed={rating === n}
            className="w-11 h-11 inline-flex items-center justify-center rounded-btn hover:bg-border/30 transition-colors"
          >
            <svg
              width="24"
              height="24"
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
          </button>
        ))}
      </fieldset>

      <label htmlFor={`review-${saleId}`} className="sr-only">
        Ceritakan pengalamanmu
      </label>
      <textarea
        id={`review-${saleId}`}
        rows={3}
        maxLength={500}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Barangnya sesuai deskripsi, penjualnya gampang dihubungi."
        className="w-full border border-border rounded-btn px-3.5 py-3 text-sm bg-surface text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
      />

      {error && <AuthAlert>{error}</AuthAlert>}

      <button
        type="submit"
        disabled={busy}
        className="self-start bg-primary hover:bg-primary-hover text-on-primary font-semibold py-2.5 px-5 rounded-btn text-sm disabled:opacity-60 min-h-[44px]"
      >
        {busy ? "Mengirim..." : "Kirim Ulasan"}
      </button>
    </form>
  );
}
