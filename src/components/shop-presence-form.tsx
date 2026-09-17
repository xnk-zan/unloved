"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { MAPS_URL_REGEX } from "@/lib/validation";
import { AuthField, AuthAlert, SelectField, authButtonClass } from "@/components/auth-ui";
import { DAYS, type DayId, type OpeningHours } from "@/lib/shop-hours";
import { FAKULTAS_LABEL, FAKULTAS_LIST, KABUPATEN_LIST, type Profile } from "@/lib/types";

export type ShopPresence = Pick<
  Profile,
  | "has_physical_shop"
  | "maps_url"
  | "shop_address"
  | "opening_hours"
  | "vacation_until"
  | "kabupaten"
  | "kecamatan"
  | "fakultas"
  | "jurusan"
>;

const DEFAULT_RANGE: [string, string] = ["09:00", "17:00"];

export default function ShopPresenceForm({
  userId,
  initial,
}: {
  userId: string;
  initial: ShopPresence;
}) {
  const router = useRouter();
  const supabase = createClient();

  const [kabupaten, setKabupaten] = useState<string>(initial.kabupaten ?? "");
  const [kecamatan, setKecamatan] = useState(initial.kecamatan ?? "");
  const [fakultas, setFakultas] = useState<string>(initial.fakultas ?? "");
  const [jurusan, setJurusan] = useState(initial.jurusan ?? "");
  const [hasShop, setHasShop] = useState(initial.has_physical_shop);
  const [mapsUrl, setMapsUrl] = useState(initial.maps_url ?? "");
  const [address, setAddress] = useState(initial.shop_address ?? "");
  const [hours, setHours] = useState<OpeningHours>(initial.opening_hours ?? {});
  const [vacationUntil, setVacationUntil] = useState(initial.vacation_until ?? "");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "ok" | "error"; message: string } | null>(null);

  function toggleDay(day: DayId, on: boolean) {
    setHours((prev) => {
      const next = { ...prev };
      if (on) next[day] = prev[day] ?? DEFAULT_RANGE;
      else delete next[day];
      return next;
    });
  }

  function setDayTime(day: DayId, index: 0 | 1, value: string) {
    setHours((prev) => {
      const range = prev[day] ?? DEFAULT_RANGE;
      const next: [string, string] = index === 0 ? [value, range[1]] : [range[0], value];
      return { ...prev, [day]: next };
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const next: Record<string, string> = {};
    const urlClean = mapsUrl.trim();

    if (hasShop && urlClean && !MAPS_URL_REGEX.test(urlClean)) {
      next.mapsUrl = "Harus tautan Google Maps (google.com/maps atau maps.app.goo.gl)";
    }
    if (address.length > 120) next.address = "Maksimal 120 karakter";
    if (kecamatan.trim().length > 60) next.kecamatan = "Maksimal 60 karakter";
    if (jurusan.trim().length > 60) next.jurusan = "Maksimal 60 karakter";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        has_physical_shop: hasShop,
        maps_url: hasShop && urlClean ? urlClean : null,
        shop_address: hasShop && address.trim() ? address.trim() : null,
        opening_hours: Object.keys(hours).length > 0 ? hours : null,
        vacation_until: vacationUntil || null,
        kabupaten: kabupaten || null,
        kecamatan: kecamatan.trim() || null,
        fakultas: fakultas || null,
        jurusan: jurusan.trim() || null,
      })
      .eq("id", userId);
    setBusy(false);

    if (error) {
      setFeedback({ tone: "error", message: `Gagal menyimpan: ${error.message}` });
      return;
    }

    setFeedback({ tone: "ok", message: "Tersimpan." });
    router.refresh();
  }

  return (
    <section className="bg-surface border border-border rounded-card p-5 shadow-soft">
      <h2 className="font-heading text-lg font-semibold text-text-primary">
        Lokasi, Toko Offline & Jadwal
      </h2>
      <p className="text-text-secondary text-sm mt-0.5 mb-4">
        Lokasi bantu pembeli tahu COD-nya masuk akal atau nggak. Sisanya isi kalau kamu punya tempat
        jualan yang bisa didatangi.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <fieldset className="grid sm:grid-cols-2 gap-3">
          <legend className="text-sm text-text-secondary mb-2">Lokasi kamu</legend>
          <SelectField
            id="kabupaten"
            label="Kabupaten/Kota"
            value={kabupaten}
            onChange={setKabupaten}
            options={KABUPATEN_LIST}
            placeholder="Pilih kabupaten/kota"
          />
          <AuthField
            id="kecamatan"
            label="Kecamatan (opsional)"
            value={kecamatan}
            onChange={(e) => setKecamatan(e.target.value)}
            placeholder="Purwokerto Utara"
            maxLength={60}
            error={errors.kecamatan}
          />
        </fieldset>

        <fieldset className="grid sm:grid-cols-2 gap-3">
          <legend className="text-sm text-text-secondary mb-2">Kampus</legend>
          <SelectField
            id="fakultas"
            label="Fakultas"
            value={fakultas}
            onChange={setFakultas}
            options={FAKULTAS_LIST}
            labels={FAKULTAS_LABEL}
            placeholder="Pilih fakultas"
          />
          <AuthField
            id="jurusan"
            label="Jurusan (opsional)"
            value={jurusan}
            onChange={(e) => setJurusan(e.target.value)}
            placeholder="Teknik Sipil"
            maxLength={60}
            error={errors.jurusan}
          />
        </fieldset>

        <div className="flex flex-col gap-3">
          <label className="flex items-start gap-3 text-sm min-h-[44px] cursor-pointer">
            <input
              type="checkbox"
              checked={hasShop}
              onChange={(e) => setHasShop(e.target.checked)}
              className="mt-1 w-5 h-5 shrink-0"
            />
            <span>
              <span className="font-medium text-text-primary">Saya punya toko offline</span>
              <span className="block text-text-secondary">
                Lokasi tampil publik di halaman tokomu.
              </span>
            </span>
          </label>

          {hasShop && (
            <p className="bg-warning/10 border border-warning/40 text-warning rounded-btn p-3 text-sm">
              Isi ini hanya kalau tempatnya memang tempat usaha — kios, stand, ruko, atau lapak.
              <strong className="font-semibold"> Jangan pasang alamat kos kamu.</strong> Lokasi ini
              terbuka untuk siapa pun di internet dan bisa terindeks mesin pencari. Buat janjian
              biasa, pakai kolom Area COD saja.
            </p>
          )}
        </div>

        {hasShop && (
          <>
            <AuthField
              id="maps-url"
              label="Tautan Google Maps"
              type="url"
              inputMode="url"
              value={mapsUrl}
              onChange={(e) => setMapsUrl(e.target.value)}
              placeholder="https://maps.app.goo.gl/..."
              hint="Buka Google Maps, cari tempatmu, tekan Bagikan, lalu salin tautannya."
              error={errors.mapsUrl}
            />

            <AuthField
              id="shop-address"
              label="Nama atau alamat tempat"
              type="text"
              maxLength={120}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Kios 12, Pasar Manis Purwokerto"
              error={errors.address}
            />
          </>
        )}

        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm text-text-secondary mb-1">Jam buka</legend>
          <div className="flex flex-col gap-2">
            {DAYS.map((d) => {
              const range = hours[d.id];
              const isOpen = Boolean(range);
              return (
                <div key={d.id} className="flex items-center gap-3 flex-wrap">
                  <label className="flex items-center gap-2 text-sm min-h-[44px] w-28 shrink-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isOpen}
                      onChange={(e) => toggleDay(d.id, e.target.checked)}
                      className="w-5 h-5"
                      aria-label={`Buka hari ${d.label}`}
                    />
                    {d.label}
                  </label>
                  {isOpen ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="time"
                        value={range![0]}
                        onChange={(e) => setDayTime(d.id, 0, e.target.value)}
                        aria-label={`Jam buka ${d.label}`}
                        className="border border-border rounded-btn px-2.5 py-2 text-sm bg-surface text-text-primary min-h-[44px]"
                      />
                      <span className="text-text-secondary text-sm">-</span>
                      <input
                        type="time"
                        value={range![1]}
                        onChange={(e) => setDayTime(d.id, 1, e.target.value)}
                        aria-label={`Jam tutup ${d.label}`}
                        className="border border-border rounded-btn px-2.5 py-2 text-sm bg-surface text-text-primary min-h-[44px]"
                      />
                    </div>
                  ) : (
                    <span className="text-sm text-text-secondary">Tutup</span>
                  )}
                </div>
              );
            })}
          </div>
        </fieldset>

        <AuthField
          id="vacation-until"
          label="Mode libur sampai"
          type="date"
          value={vacationUntil}
          onChange={(e) => setVacationUntil(e.target.value)}
          hint="Selama periode ini barangmu disembunyikan dari katalog. Kosongkan untuk kembali berjualan."
        />

        {feedback?.tone === "error" && <AuthAlert>{feedback.message}</AuthAlert>}
        {feedback?.tone === "ok" && (
          <p role="status" className="text-sm text-primary-dark font-medium">
            {feedback.message}
          </p>
        )}

        <button type="submit" disabled={busy} className={`${authButtonClass} self-start`}>
          {busy ? "Menyimpan..." : "Simpan"}
        </button>
      </form>
    </section>
  );
}
