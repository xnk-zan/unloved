"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { validateItemForm, type ItemFormInput } from "@/lib/validation";
import { AuthField, AuthAlert, SelectField, authButtonClass } from "@/components/auth-ui";
import { jakartaToday } from "@/lib/shop-hours";
import { KATEGORI_LIST, KONDISI_LIST } from "@/lib/types";

const emptyForm: ItemFormInput = {
  nama_barang: "",
  kategori: "",
  harga: "",
  kondisi: "",
  deskripsi: "",
  wa: "",
};

/**
 * A want-to-buy post carries no photos: you cannot photograph something you do
 * not own yet. That is the whole reason this is its own page rather than a mode
 * on /jual — without the upload, compression and preview there is almost
 * nothing left to share, and threading a flag through the app's most important
 * form to save a few fields would be a bad trade.
 */
export default function PasangPermintaanPage() {
  const router = useRouter();
  const supabase = createClient();

  const [form, setForm] = useState<ItemFormInput>(emptyForm);
  const [deadline, setDeadline] = useState("");
  const [errors, setErrors] = useState<ReturnType<typeof validateItemForm>>({});
  const [deadlineError, setDeadlineError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");

  useEffect(() => {
    async function prefillWa() {
      const { data } = await supabase.auth.getUser();
      const wa = data.user?.user_metadata?.wa as string | undefined;
      if (wa) setForm((prev) => (prev.wa ? prev : { ...prev, wa }));
    }
    prefillWa();
  }, [supabase]);

  function updateField(key: keyof ItemFormInput, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError("");

    const fieldErrors = validateItemForm(form);
    const pastDeadline = Boolean(deadline) && deadline < jakartaToday();
    setErrors(fieldErrors);
    setDeadlineError(pastDeadline ? "Tanggalnya sudah lewat" : "");
    if (Object.keys(fieldErrors).length > 0 || pastDeadline) return;

    setStatus("submitting");
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      setStatus("error");
      setSubmitError("Sesi kamu habis. Masuk lagi, ya.");
      return;
    }

    const { error } = await supabase.from("items").insert({
      user_id: auth.user.id,
      kind: "cari",
      nama_barang: form.nama_barang.trim(),
      kategori: form.kategori,
      harga: Number(form.harga),
      kondisi: form.kondisi,
      deskripsi: form.deskripsi.trim() || null,
      foto_urls: [],
      deadline: deadline || null,
      wa: form.wa.trim(),
    });

    if (error) {
      setStatus("error");
      setSubmitError(
        error.code === "42501"
          ? "Akun kamu belum bisa pasang permintaan. Pastikan email kampus sudah diverifikasi."
          : `Gagal memasang permintaan: ${error.message}`
      );
      return;
    }

    router.push("/dicari");
    router.refresh();
  }

  return (
    <div className="max-w-[640px] mx-auto w-full px-4 md:px-6 py-8">
      <h1 className="font-heading text-2xl font-semibold text-text-primary">Pasang Permintaan</h1>
      <p className="text-text-secondary mt-1 mb-6">
        Nggak nemu di katalog? Tulis apa yang kamu cari, biar yang punya bisa menawarkan.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <AuthField
          id="nama-barang"
          label="Barang yang dicari"
          value={form.nama_barang}
          onChange={(e) => updateField("nama_barang", e.target.value)}
          placeholder="Kalkulator Casio FX-991EX"
          maxLength={100}
          error={errors.nama_barang}
        />

        <SelectField
          id="kategori"
          label="Kategori"
          value={form.kategori}
          onChange={(value) => updateField("kategori", value)}
          options={KATEGORI_LIST}
          placeholder="Pilih kategori"
        />
        {errors.kategori && <p className="text-warning text-xs -mt-2">{errors.kategori}</p>}

        <AuthField
          id="harga"
          label="Budget maksimal (Rp)"
          type="number"
          inputMode="numeric"
          min={1}
          value={form.harga}
          onChange={(e) => updateField("harga", e.target.value)}
          hint="Angka tertinggi yang kamu siap bayar. Penawar bisa nego di bawahnya."
          error={errors.harga}
        />

        <SelectField
          id="kondisi"
          label="Kondisi yang diterima"
          value={form.kondisi}
          onChange={(value) => updateField("kondisi", value)}
          options={KONDISI_LIST}
          placeholder="Pilih kondisi"
        />
        {errors.kondisi && <p className="text-warning text-xs -mt-2">{errors.kondisi}</p>}

        <AuthField
          id="deadline"
          label="Dibutuhkan sampai (opsional)"
          type="date"
          min={jakartaToday()}
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          hint="Setelah tanggal ini permintaanmu berhenti tampil."
          error={deadlineError}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="deskripsi" className="text-sm text-text-secondary">
            Detail & titik janjian COD
          </label>
          <textarea
            id="deskripsi"
            value={form.deskripsi}
            onChange={(e) => updateField("deskripsi", e.target.value)}
            maxLength={500}
            rows={4}
            placeholder="Warna bebas, yang penting masih berfungsi. COD bisa di sekitar Grendeng."
            className="w-full border border-border rounded-btn px-3.5 py-3 text-sm bg-surface text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
          {errors.deskripsi && <p className="text-warning text-xs">{errors.deskripsi}</p>}
        </div>

        <AuthField
          id="wa"
          label="Nomor WhatsApp aktif"
          inputMode="tel"
          value={form.wa}
          onChange={(e) => updateField("wa", e.target.value)}
          placeholder="08123456789"
          error={errors.wa}
        />

        {submitError && <AuthAlert>{submitError}</AuthAlert>}

        <button type="submit" disabled={status === "submitting"} className={authButtonClass}>
          {status === "submitting" ? "Memasang..." : "Pasang Permintaan"}
        </button>
      </form>
    </div>
  );
}
