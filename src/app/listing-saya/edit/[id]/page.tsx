"use client";

import { useEffect, useState } from "react";
import TagPicker from "@/components/tag-picker";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Item, KATEGORI_LIST, KONDISI_LIST } from "@/lib/types";
import { validateItemForm, ItemFormInput } from "@/lib/validation";
import PhotoPicker, { PickedPhoto } from "@/components/photo-picker";

export default function EditListingPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const supabase = createClient();

  const [item, setItem] = useState<Item | null>(null);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState<ItemFormInput | null>(null);
  const [existingPhotos, setExistingPhotos] = useState<string[]>([]);
  const [newPhotos, setNewPhotos] = useState<PickedPhoto[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [errors, setErrors] = useState<ReturnType<typeof validateItemForm>>({});
  const [photoError, setPhotoError] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setLoadError("Sesi login berakhir, silakan masuk kembali.");
        return;
      }

      // Scoped to the current user rather than left to RLS alone: a tersedia
      // listing is public to read by design (the catalogue needs that), so
      // without this filter the form would load — and look editable — for
      // anyone who opened this URL, not just its owner. A want-to-buy post
      // has its own edit page at /dicari/edit/[id] — this form is shaped for
      // a sell listing (photos, tags) and would otherwise be a dead end for
      // one (no photos to satisfy the "at least 1" check).
      const { data, error } = await supabase
        .from("items")
        .select("*")
        .eq("id", params.id)
        .eq("kind", "jual")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error || !data) {
        setLoadError("Barang tidak ditemukan atau kamu tidak punya akses.");
        return;
      }
      const row = data as Item;
      setItem(row);
      setExistingPhotos(row.foto_urls);
      setForm({
        nama_barang: row.nama_barang,
        kategori: row.kategori,
        harga: String(row.harga),
        kondisi: row.kondisi,
        deskripsi: row.deskripsi ?? "",
        wa: row.wa,
      });
      setTags(row.tags ?? []);
    }
    load();
  }, [params.id, supabase]);

  function updateField<K extends keyof ItemFormInput>(key: K, value: ItemFormInput[K]) {
    setForm((f) => (f ? { ...f, [key]: value } : f));
  }

  function removeExistingPhoto(index: number) {
    setExistingPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form || !item) return;

    const fieldErrors = validateItemForm(form);
    const totalPhotos = existingPhotos.length + newPhotos.length;
    if (totalPhotos === 0) setPhotoError("Minimal 1 foto barang wajib ada");
    else setPhotoError("");
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0 || totalPhotos === 0) return;

    setStatus("submitting");

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSubmitError("Sesi login berakhir, silakan masuk kembali");
      setStatus("error");
      return;
    }

    const uploadedUrls: string[] = [];
    for (const [i, p] of newPhotos.entries()) {
      const path = `${user.id}/${Date.now()}-${i}-${p.file.name}`;
      const { error: uploadError } = await supabase.storage.from("item-photos").upload(path, p.file);
      if (uploadError) {
        setSubmitError("Gagal mengunggah foto: " + uploadError.message);
        setStatus("error");
        return;
      }
      const {
        data: { publicUrl },
      } = supabase.storage.from("item-photos").getPublicUrl(path);
      uploadedUrls.push(publicUrl);
    }

    const { error: updateError, count } = await supabase
      .from("items")
      .update(
        {
          nama_barang: form.nama_barang.trim(),
          kategori: form.kategori,
          harga: Number(form.harga),
          kondisi: form.kondisi,
          deskripsi: form.deskripsi.trim() || null,
          foto_urls: [...existingPhotos, ...uploadedUrls],
          tags: tags.length > 0 ? tags : null,
          wa: form.wa.trim(),
        },
        { count: "exact" }
      )
      .eq("id", item.id)
      .eq("user_id", user.id);

    // RLS silently matches zero rows rather than erroring when it blocks a
    // write, so "no error" alone is not "saved" — the load-time filter above
    // already keeps a stranger out, this is the same check for the case that
    // filter cannot cover: the listing was deleted or changed hands in the
    // gap between opening this form and submitting it.
    if (updateError || !count) {
      setSubmitError(
        updateError
          ? "Gagal menyimpan perubahan: " + updateError.message
          : "Barang ini sudah tidak bisa diakses — mungkin sudah dihapus."
      );
      setStatus("error");
      return;
    }

    router.push(`/u/${item.short_code}`);
    router.refresh();
  }

  if (loadError) {
    return (
      <div className="max-w-lg mx-auto w-full px-4 py-16 text-center">
        <p className="text-warning">{loadError}</p>
        <Link href="/listing-saya" className="text-primary-dark underline underline-offset-2 text-sm mt-2 inline-block">
          Kembali ke Listing Saya
        </Link>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="max-w-2xl mx-auto w-full px-4 py-8">
        <div className="h-8 w-1/2 skeleton rounded-btn mb-6" />
        <div className="h-64 skeleton rounded-card" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto w-full px-4 md:px-6 lg:px-10 py-8">
      <h1 className="font-heading text-2xl font-semibold mb-6">Edit Barang</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          {existingPhotos.length > 0 && (
            <div className="flex gap-2 mb-2">
              {existingPhotos.map((url, i) => (
                <div key={url} className="relative w-16 h-16 rounded-btn overflow-hidden shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={form?.nama_barang || `Foto ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeExistingPhoto(i)}
                    aria-label={`Hapus foto ${i + 1}`}
                    className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/60 text-white text-xs flex items-center justify-center"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
          {existingPhotos.length + newPhotos.length < 3 && (
            <PhotoPicker
              photos={newPhotos}
              onChange={setNewPhotos}
              error={photoError}
              itemName={form?.nama_barang}
            />
          )}
        </div>

        <Field label="Nama Barang" error={errors.nama_barang}>
          <input
            value={form.nama_barang}
            onChange={(e) => updateField("nama_barang", e.target.value)}
            maxLength={100}
            className="border border-border rounded-btn px-3.5 py-3 text-sm min-h-[44px]"
          />
        </Field>

        <Field label="Kategori" error={errors.kategori}>
          <select
            value={form.kategori}
            onChange={(e) => updateField("kategori", e.target.value)}
            className="border border-border rounded-btn px-3.5 py-3 text-sm min-h-[44px] bg-surface"
          >
            {KATEGORI_LIST.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Kondisi" error={errors.kondisi}>
          <div className="flex flex-col gap-2">
            {KONDISI_LIST.map((k) => (
              <label key={k} className="flex items-center gap-2 text-sm min-h-[44px]">
                <input
                  type="radio"
                  name="kondisi"
                  value={k}
                  checked={form.kondisi === k}
                  onChange={(e) => updateField("kondisi", e.target.value)}
                />
                {k}
              </label>
            ))}
          </div>
        </Field>

        <Field label="Harga (Rp)" error={errors.harga}>
          <input
            type="number"
            min={1}
            value={form.harga}
            onChange={(e) => updateField("harga", e.target.value)}
            className="border border-border rounded-btn px-3.5 py-3 text-sm min-h-[44px]"
          />
        </Field>

        <Field label="Nomor WhatsApp Aktif" error={errors.wa}>
          <input
            value={form.wa}
            onChange={(e) => updateField("wa", e.target.value)}
            placeholder="08123456789"
            className="border border-border rounded-btn px-3.5 py-3 text-sm min-h-[44px]"
          />
        </Field>

        <TagPicker value={tags} onChange={setTags} />

        <Field label="Deskripsi & titik janjian COD" error={errors.deskripsi}>
          <textarea
            value={form.deskripsi}
            onChange={(e) => updateField("deskripsi", e.target.value)}
            maxLength={500}
            rows={4}
            className="border border-border rounded-btn px-3.5 py-3 text-sm"
          />
        </Field>

        {submitError && <p className="text-warning text-sm">{submitError}</p>}

        <button
          type="submit"
          disabled={status === "submitting"}
          className="bg-primary hover:bg-primary-hover text-on-primary font-semibold py-3.5 rounded-btn transition-colors disabled:opacity-60 min-h-[44px]"
        >
          {status === "submitting" ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm text-text-secondary">{label}</label>
      {children}
      {error && <p className="text-warning text-sm">{error}</p>}
    </div>
  );
}
