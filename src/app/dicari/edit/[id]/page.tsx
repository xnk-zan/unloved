"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { validateItemForm, type ItemFormInput } from "@/lib/validation";
import { AuthField, AuthAlert, SelectField, authButtonClass } from "@/components/auth-ui";
import { jakartaToday } from "@/lib/shop-hours";
import { KATEGORI_LIST, KONDISI_LIST, type Item } from "@/lib/types";

/**
 * A want-to-buy post's own edit page, mirroring /dicari/baru's form rather
 * than reusing /listing-saya/edit/[id] — that page's shape is a sell listing
 * (photos, tags) and a request has neither, so bolting a kind switch onto it
 * would just grow one form to do two jobs.
 */
export default function EditPermintaanPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const supabase = createClient();

  const [form, setForm] = useState<ItemFormInput | null>(null);
  const [deadline, setDeadline] = useState("");
  const [loadError, setLoadError] = useState("");
  const [errors, setErrors] = useState<ReturnType<typeof validateItemForm>>({});
  const [deadlineError, setDeadlineError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setLoadError("Sesi login berakhir, silakan masuk kembali.");
        return;
      }

      // Scoped to the current user rather than left to RLS alone: an open
      // request is public to read by design (/dicari needs that), so without
      // this filter the form would load for anyone who opened this URL, not
      // just the person who posted it.
      const { data, error } = await supabase
        .from("items")
        .select("*")
        .eq("id", params.id)
        .eq("kind", "cari")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error || !data) {
        setLoadError("Permintaan tidak ditemukan atau kamu tidak punya akses.");
        return;
      }
      const row = data as Item;
      setForm({
        nama_barang: row.nama_barang,
        kategori: row.kategori,
        harga: String(row.harga),
        kondisi: row.kondisi,
        deskripsi: row.deskripsi ?? "",
        wa: row.wa,
      });
      setDeadline(row.deadline ?? "");
    }
    load();
  }, [params.id, supabase]);

  function updateField(key: keyof ItemFormInput, value: string) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSubmitError("");

    const fieldErrors = validateItemForm(form);
    const pastDeadline = Boolean(deadline) && deadline < jakartaToday();
    setErrors(fieldErrors);
    setDeadlineError(pastDeadline ? "Tanggalnya sudah lewat" : "");
    if (Object.keys(fieldErrors).length > 0 || pastDeadline) return;

    setStatus("submitting");
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setStatus("error");
      setSubmitError("Sesi login berakhir, silakan masuk kembali.");
      return;
    }

    const { error, count } = await supabase
      .from("items")
      .update(
        {
          nama_barang: form.nama_barang.trim(),
          kategori: form.kategori,
          harga: Number(form.harga),
          kondisi: form.kondisi,
          deskripsi: form.deskripsi.trim() || null,
          deadline: deadline || null,
          wa: form.wa.trim(),
        },
        { count: "exact" }
      )
      .eq("id", params.id)
      .eq("user_id", user.id);

    // RLS silently matches zero rows rather than erroring when it blocks a
    // write, so "no error" alone is not "saved" — the load-time filter above
    // already keeps a stranger out, this is the same check for the gap
    // between opening the form and submitting it (deleted meanwhile, etc.).
    if (error || !count) {
      setStatus("error");
      setSubmitError(
        error
          ? `Gagal menyimpan perubahan: ${error.message}`
          : "Permintaan ini sudah tidak bisa diakses — mungkin sudah dihapus."
      );
      return;
    }

    router.push("/listing-saya");
    router.refresh();
  }

  if (loadError) {
    return (
      <div className="max-w-lg mx-auto w-full px-4 py-16 text-center">
        <p className="text-warning">{loadError}</p>
        <Link
          href="/listing-saya"
          className="text-primary-dark underline underline-offset-2 text-sm mt-2 inline-block"
        >
          Kembali ke Listing Saya
        </Link>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="max-w-[640px] mx-auto w-full px-4 py-8">
        <div className="h-8 w-1/2 skeleton rounded-btn mb-6" />
        <div className="h-64 skeleton rounded-card" />
      </div>
    );
  }

  return (
    <div className="max-w-[640px] mx-auto w-full px-4 md:px-6 py-8">
      <h1 className="font-heading text-2xl font-semibold text-text-primary">Edit Permintaan</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-6" noValidate>
        <AuthField
          id="nama-barang"
          label="Barang yang dicari"
          value={form.nama_barang}
          onChange={(e) => updateField("nama_barang", e.target.value)}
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
          error={errors.wa}
        />

        {submitError && <AuthAlert>{submitError}</AuthAlert>}

        <button type="submit" disabled={status === "submitting"} className={authButtonClass}>
          {status === "submitting" ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </form>
    </div>
  );
}
