"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/compress-image";

export default function ImageField({
  id,
  label,
  hint,
  value,
  onChange,
  userId,
  shape = "square",
}: {
  id: string;
  label: string;
  hint?: string;
  value: string | null;
  onChange: (url: string | null) => void;
  userId: string;
  shape?: "square" | "banner";
}) {
  const supabase = createClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setBusy(true);
    setError("");

    const compressed = await compressImage(file);
    if (compressed.size > 2 * 1024 * 1024) {
      setBusy(false);
      setError("Ukuran gambar masih di atas 2MB, coba gambar lain.");
      return;
    }

    const ext = compressed.type === "image/png" ? "png" : compressed.type === "image/jpeg" ? "jpg" : "webp";
    const path = `profil/${userId}/${id}-${Date.now()}.${ext}`;

    // No upsert: the bucket only grants INSERT and DELETE, so an upsert would
    // ask for UPDATE and be refused. The timestamped path is already unique.
    const { error: uploadError } = await supabase.storage
      .from("item-photos")
      .upload(path, compressed);

    if (uploadError) {
      setBusy(false);
      setError(`Gagal mengunggah: ${uploadError.message}`);
      return;
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("item-photos").getPublicUrl(path);

    setBusy(false);
    onChange(publicUrl);
  }

  const previewClass =
    shape === "square"
      ? "w-20 h-20 rounded-full"
      : "w-full aspect-[3/1] rounded-btn";

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm text-text-secondary">
        {label}
      </label>

      <div className={`${previewClass} overflow-hidden bg-border/30 relative`}>
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element -- preview of a just-uploaded blob URL
          <img src={value} alt="" className="w-full h-full object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-xs text-text-secondary">
            Belum ada
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFile}
          disabled={busy}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="block text-sm border border-border rounded-btn p-2.5 min-h-[44px] flex-1 min-w-0"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-sm text-warning underline underline-offset-4 min-h-[44px] px-2"
          >
            Hapus
          </button>
        )}
      </div>

      {busy && <p className="text-xs text-text-secondary">Mengunggah...</p>}
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-text-secondary">
          {hint}
        </p>
      )}
      {error && (
        <p role="alert" className="text-warning text-xs">
          {error}
        </p>
      )}
    </div>
  );
}
