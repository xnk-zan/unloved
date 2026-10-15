"use client";

import { useEffect, useState } from "react";
import TagPicker from "@/components/tag-picker";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { KATEGORI_LIST, KONDISI_LIST } from "@/lib/types";
import { validateItemForm, ItemFormInput } from "@/lib/validation";
import { formatRupiah } from "@/lib/format";
import PhotoPicker, { PickedPhoto } from "@/components/photo-picker";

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
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [errors, setErrors] = useState<ReturnType<typeof validateItemForm>>({});
  const [photoError, setPhotoError] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [submitError, setSubmitError] = useState("");
  const [agreedToS, setAgreedToS] = useState(false);
  const [tosError, setTosError] = useState(false);

  function updateField<K extends keyof ItemFormInput>(key: K, value: ItemFormInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  useEffect(() => {
    let active = true;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const savedWa = user?.user_metadata?.wa as string | undefined;
      if (active && savedWa) setForm((f) => (f.wa ? f : { ...f, wa: savedWa }));
    })();
    return () => {
      active = false;
    };
  }, [supabase]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fieldErrors = validateItemForm(form);
    if (photos.length === 0) setPhotoError("Minimal 1 foto barang wajib diunggah");
    else setPhotoError("");
    setErrors(fieldErrors);
    setTosError(!agreedToS);
    if (Object.keys(fieldErrors).length > 0 || photos.length === 0 || !agreedToS) return;

    setStatus("submitting");

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSubmitError("Sesi login berakhir, silakan masuk kembali");
      setStatus("error");
      return;
    }

    const fotoUrls: string[] = [];
    for (const [i, p] of photos.entries()) {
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
      fotoUrls.push(publicUrl);
    }

    const { data: inserted, error: insertError } = await supabase
      .from("items")
      .insert({
        user_id: user.id,
        nama_barang: form.nama_barang.trim(),
        kategori: form.kategori,
        harga: Number(form.harga),
        kondisi: form.kondisi,
        deskripsi: form.deskripsi.trim() || null,
        foto_urls: fotoUrls,
        tags: tags.length > 0 ? tags : null,
        wa: form.wa.trim(),
      })
      .select("short_code")
      .single();

    if (insertError || !inserted) {
      setSubmitError(
        insertError?.code === "42501"
          ? "Akun kamu belum boleh memasang barang. Pastikan email kampus sudah diverifikasi dan akun tidak dibekukan."
          : "Gagal menyimpan barang: " + (insertError?.message ?? "unknown error")
      );
      setStatus("error");
      return;
    }

    router.push(`/u/${inserted.short_code}`);
    router.refresh();
  }

  const hargaNumber = Number(form.harga);

  return (
    <div className="max-w-6xl mx-auto w-full px-4 md:px-6 lg:px-10 py-8 grid md:grid-cols-[1.2fr_1fr] lg:grid-cols-[minmax(0,1fr)_380px] gap-8 lg:gap-14">
      <div>
        <h1 className="font-heading text-2xl font-semibold mb-6">Jual Barang Preloved</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <PhotoPicker
            photos={photos}
            onChange={setPhotos}
            error={photoError}
            itemName={form.nama_barang}
          />

          <Field label="Nama Barang" error={errors.nama_barang}>
            <input
              value={form.nama_barang}
              onChange={(e) => updateField("nama_barang", e.target.value)}
              maxLength={100}
              className="border border-border rounded-btn px-3.5 py-3 text-sm min-h-[44px]"
            />
          </Field>

          <div className="grid lg:grid-cols-2 gap-4">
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

          </div>

          <Field label="Kondisi" error={errors.kondisi}>
            <div role="radiogroup" className="flex flex-col lg:flex-row gap-2">
              {KONDISI_LIST.map((k) => (
                <label
                  key={k}
                  className={`flex-1 flex items-center justify-center rounded-btn border text-sm font-medium min-h-[44px] px-3 cursor-pointer transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary-dark ${
                    form.kondisi === k
                      ? "bg-accent border-primary-dark text-primary-dark"
                      : "bg-surface border-border text-text-secondary hover:border-text-secondary/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="kondisi"
                    value={k}
                    checked={form.kondisi === k}
                    onChange={(e) => updateField("kondisi", e.target.value)}
                    className="sr-only"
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
            className="bg-primary hover:bg-primary-hover text-on-primary font-semibold py-3.5 rounded-btn transition-colors disabled:opacity-60 min-h-[44px]"
          >
            {status === "submitting" ? "Mengunggah..." : "Terbitkan Barang"}
          </button>
        </form>
      </div>

      <div className="lg:sticky lg:top-24 self-start">
        <h2 className="text-sm font-semibold text-text-secondary mb-2">Preview Kartu Katalog</h2>
        <div className="bg-surface border border-border rounded-card overflow-hidden shadow-soft max-w-xs lg:max-w-none">
          <div className="relative w-full aspect-square bg-secondary">
            {photos[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photos[0].preview}
                alt={form.nama_barang || "Preview barang"}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-text-secondary text-sm">
                Belum ada foto
              </div>
            )}
            {form.kondisi && (
              <span className="absolute bottom-2.5 left-2.5 bg-surface/90 text-text-primary px-2 py-0.5 rounded-md text-[11px] font-medium">
                {form.kondisi}
              </span>
            )}
          </div>
          <div className="p-3">
            <p className="text-base font-bold text-primary-dark tabular-nums">
              {hargaNumber > 0 ? formatRupiah(hargaNumber) : "Rp 0"}
            </p>
            <p className="mt-0.5 text-sm text-text-primary leading-snug line-clamp-2">
              {form.nama_barang || "Nama barang"}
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
