"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { KATEGORI_LIST, KONDISI_LIST } from "@/lib/types";
import { validateItemForm, ItemFormInput } from "@/lib/validation";
import { compressImage } from "@/lib/compress-image";
import { formatRupiah } from "@/lib/format";

const initialForm: ItemFormInput = {
  nama_barang: "",
  kategori: "",
  harga: "",
  kondisi: "",
  deskripsi: "",
  wa: "",
};

export default function JualBarangPage() {
  const router = useRouter();
  const supabase = createClient();
  const [form, setForm] = useState<ItemFormInput>(initialForm);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<ReturnType<typeof validateItemForm>>({});
  const [photoError, setPhotoError] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [submitError, setSubmitError] = useState("");
  const [agreedToS, setAgreedToS] = useState(false);
  const [tosError, setTosError] = useState(false);

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError("");
    const compressed = await compressImage(file);
    if (compressed.size > 2 * 1024 * 1024) {
      setPhotoError("Ukuran foto masih terlalu besar (maks. 2MB), coba foto lain");
      return;
    }
    setPhoto(compressed);
    setPhotoPreview(URL.createObjectURL(compressed));
  }

  function updateField<K extends keyof ItemFormInput>(key: K, value: ItemFormInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fieldErrors = validateItemForm(form);
    if (!photo) setPhotoError("Foto barang wajib diunggah");
    setErrors(fieldErrors);
    setTosError(!agreedToS);
    if (Object.keys(fieldErrors).length > 0 || !photo || !agreedToS) return;

    setStatus("submitting");

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSubmitError("Sesi login berakhir, silakan masuk kembali");
      setStatus("error");
      return;
    }

    const path = `${user.id}/${Date.now()}-${photo.name}`;
    const { error: uploadError } = await supabase.storage.from("item-photos").upload(path, photo);
    if (uploadError) {
      setSubmitError("Gagal mengunggah foto: " + uploadError.message);
      setStatus("error");
      return;
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("item-photos").getPublicUrl(path);

    const { data: inserted, error: insertError } = await supabase
      .from("items")
      .insert({
        user_id: user.id,
        nama_barang: form.nama_barang.trim(),
        kategori: form.kategori,
        harga: Number(form.harga),
        kondisi: form.kondisi,
        deskripsi: form.deskripsi.trim() || null,
        foto_url: publicUrl,
        wa: form.wa.trim(),
      })
      .select("id")
      .single();

    if (insertError || !inserted) {
      setSubmitError("Gagal menyimpan barang: " + (insertError?.message ?? "unknown error"));
      setStatus("error");
      return;
    }

    router.push(`/item/${inserted.id}`);
    router.refresh();
  }

  const hargaNumber = Number(form.harga);

  return (
    <div className="max-w-4xl mx-auto w-full px-4 md:px-6 lg:px-10 py-8 grid md:grid-cols-[1.2fr_1fr] gap-8">
      <div>
        <h1 className="font-heading text-2xl font-semibold mb-6">Jual Barang Preloved</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label htmlFor="foto" className="text-sm text-text-secondary block mb-1">
              Foto Barang
            </label>
            <input
              id="foto"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoChange}
              className="block w-full text-sm border border-border rounded-btn p-2.5 min-h-[44px]"
            />
            {photoError && <p className="text-warning text-sm mt-1">{photoError}</p>}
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
              <option value="">Pilih kategori</option>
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

          <Field label="Deskripsi & titik janjian COD" error={errors.deskripsi}>
            <textarea
              value={form.deskripsi}
              onChange={(e) => updateField("deskripsi", e.target.value)}
              maxLength={500}
              rows={4}
              className="border border-border rounded-btn px-3.5 py-3 text-sm"
            />
          </Field>

          <div>
            <label className="flex items-start gap-2 text-sm min-h-[44px]">
              <input
                type="checkbox"
                checked={agreedToS}
                onChange={(e) => {
                  setAgreedToS(e.target.checked);
                  if (e.target.checked) setTosError(false);
                }}
                className="mt-0.5"
              />
              <span>
                Saya sudah membaca &amp; menyetujui{" "}
                <Link
                  href="/syarat-dan-ketentuan"
                  target="_blank"
                  className="text-primary-dark underline underline-offset-2 font-medium"
                >
                  Syarat &amp; Ketentuan
                </Link>{" "}
                UnLoved, termasuk bahwa transaksi sepenuhnya tanggung jawab saya sendiri.
              </span>
            </label>
            {tosError && (
              <p className="text-warning text-sm mt-1">
                Kamu perlu menyetujui Syarat &amp; Ketentuan dulu sebelum menerbitkan barang
              </p>
            )}
          </div>

          {submitError && <p className="text-warning text-sm">{submitError}</p>}

          <button
            type="submit"
            disabled={status === "submitting"}
            className="bg-primary hover:bg-primary-dark text-text-primary font-semibold py-3.5 rounded-btn transition-colors disabled:opacity-60 min-h-[44px]"
          >
            {status === "submitting" ? "Mengunggah..." : "Terbitkan Barang"}
          </button>
        </form>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-text-secondary mb-2">Preview Kartu Katalog</h2>
        <div className="bg-surface border border-border rounded-card overflow-hidden shadow-soft max-w-xs">
          <div className="relative w-full aspect-[4/5] bg-border/20">
            {photoPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoPreview} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-text-secondary text-sm">
                Belum ada foto
              </div>
            )}
            {form.kategori && (
              <span className="absolute top-2.5 left-2.5 bg-secondary/90 text-text-primary px-2.5 py-0.5 rounded-full text-xs font-semibold">
                {form.kategori}
              </span>
            )}
          </div>
          <div className="p-3">
            <p className="font-heading text-base font-medium line-clamp-2">
              {form.nama_barang || "Nama barang"}
            </p>
            <p className="text-base font-semibold text-primary-dark mt-1">
              {hargaNumber > 0 ? formatRupiah(hargaNumber) : "Rp 0"}
            </p>
          </div>
        </div>
      </div>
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
