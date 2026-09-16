"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AuthField, AuthAlert, authButtonClass } from "@/components/auth-ui";
import {
  DEFAULT_SECTION_ORDER,
  SECTION_LABEL,
  type SectionKey,
  type ShopSection,
} from "@/lib/types";

type Row = Pick<ShopSection, "id" | "nama" | "position">;

function move<T>(list: T[], from: number, to: number) {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export default function ShopLayoutForm({
  userId,
  initialAnnouncement,
  initialOrder,
  initialSections,
}: {
  userId: string;
  initialAnnouncement: string | null;
  initialOrder: SectionKey[] | null;
  initialSections: Row[];
}) {
  const router = useRouter();
  const supabase = createClient();

  const [announcement, setAnnouncement] = useState(initialAnnouncement ?? "");
  const [order, setOrder] = useState<SectionKey[]>(
    initialOrder?.length === DEFAULT_SECTION_ORDER.length ? initialOrder : DEFAULT_SECTION_ORDER
  );
  const [sections, setSections] = useState<Row[]>(initialSections);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [newName, setNewName] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState<{ tone: "ok" | "error"; message: string } | null>(null);

  function addSection() {
    const nama = newName.trim();
    if (!nama) return;
    if (nama.length > 30) {
      setError("Nama etalase maksimal 30 karakter");
      return;
    }
    if (sections.some((s) => s.nama.toLowerCase() === nama.toLowerCase())) {
      setError("Sudah ada etalase dengan nama itu");
      return;
    }
    setError("");
    setSections((prev) => [...prev, { id: crypto.randomUUID(), nama, position: prev.length }]);
    setNewName("");
  }

  function removeSection(id: string) {
    setSections((prev) => prev.filter((s) => s.id !== id));
    // only rows that exist server-side need a delete
    if (initialSections.some((s) => s.id === id)) setRemovedIds((prev) => [...prev, id]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setBusy(true);

    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        announcement: announcement.trim() || null,
        section_order: order,
      })
      .eq("id", userId);

    if (profileError) {
      setBusy(false);
      setFeedback({ tone: "error", message: `Gagal menyimpan: ${profileError.message}` });
      return;
    }

    if (removedIds.length > 0) {
      const { error: deleteError } = await supabase
        .from("shop_sections")
        .delete()
        .in("id", removedIds);
      if (deleteError) {
        setBusy(false);
        setFeedback({ tone: "error", message: `Gagal menghapus etalase: ${deleteError.message}` });
        return;
      }
    }

    if (sections.length > 0) {
      const { error: upsertError } = await supabase.from("shop_sections").upsert(
        sections.map((s, i) => ({ id: s.id, user_id: userId, nama: s.nama, position: i }))
      );
      if (upsertError) {
        setBusy(false);
        setFeedback({ tone: "error", message: `Gagal menyimpan etalase: ${upsertError.message}` });
        return;
      }
    }

    setBusy(false);
    setRemovedIds([]);
    setFeedback({ tone: "ok", message: "Tata letak toko tersimpan." });
    router.refresh();
  }

  return (
    <section className="bg-surface border border-border rounded-card p-5 shadow-soft">
      <h2 className="font-heading text-lg font-semibold text-text-primary">Tata Letak Toko</h2>
      <p className="text-text-secondary text-sm mt-0.5 mb-4">
        Pengumuman, urutan bagian, dan etalase buatanmu sendiri.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="announcement" className="text-sm text-text-secondary">
            Pengumuman
          </label>
          <input
            id="announcement"
            type="text"
            maxLength={120}
            value={announcement}
            onChange={(e) => setAnnouncement(e.target.value)}
            placeholder="Lagi diskon 20% sampai Jumat!"
            className="w-full border border-border rounded-btn px-3.5 py-3 text-sm bg-surface text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 min-h-[44px]"
          />
          <p className="text-xs text-text-secondary">
            {announcement.length}/120 karakter. Kosongkan untuk menyembunyikan.
          </p>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm text-text-secondary mb-1">Urutan bagian halaman toko</legend>
          <ol className="flex flex-col gap-2">
            {order.map((key, i) => (
              <li
                key={key}
                className="flex items-center justify-between gap-3 border border-border rounded-btn px-3 py-2"
              >
                <span className="text-sm text-text-primary">
                  {i + 1}. {SECTION_LABEL[key]}
                </span>
                <span className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setOrder((prev) => move(prev, i, i - 1))}
                    disabled={i === 0}
                    aria-label={`Naikkan ${SECTION_LABEL[key]}`}
                    className="w-11 h-11 rounded-btn border border-border text-text-primary disabled:opacity-40 hover:bg-border/30 transition-colors"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrder((prev) => move(prev, i, i + 1))}
                    disabled={i === order.length - 1}
                    aria-label={`Turunkan ${SECTION_LABEL[key]}`}
                    className="w-11 h-11 rounded-btn border border-border text-text-primary disabled:opacity-40 hover:bg-border/30 transition-colors"
                  >
                    ↓
                  </button>
                </span>
              </li>
            ))}
          </ol>
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm text-text-secondary mb-1">Etalase</legend>
          <p className="text-xs text-text-secondary mb-1">
            Kelompokkan barangmu sendiri, misal &ldquo;Baju&rdquo; atau &ldquo;Buku Semester
            1&rdquo;. Barang diatur etalasenya dari halaman Listing Saya.
          </p>

          {sections.length > 0 && (
            <ul className="flex flex-col gap-2 mb-2">
              {sections.map((s, i) => (
                <li
                  key={s.id}
                  className="flex items-center gap-2 border border-border rounded-btn px-3 py-2"
                >
                  <input
                    value={s.nama}
                    maxLength={30}
                    onChange={(e) =>
                      setSections((prev) =>
                        prev.map((row) => (row.id === s.id ? { ...row, nama: e.target.value } : row))
                      )
                    }
                    aria-label={`Nama etalase ${i + 1}`}
                    className="flex-1 min-w-0 bg-transparent text-sm text-text-primary focus:outline-none min-h-[44px]"
                  />
                  <button
                    type="button"
                    onClick={() => setSections((prev) => move(prev, i, i - 1))}
                    disabled={i === 0}
                    aria-label={`Naikkan etalase ${s.nama}`}
                    className="w-11 h-11 rounded-btn border border-border disabled:opacity-40 hover:bg-border/30 transition-colors shrink-0"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => setSections((prev) => move(prev, i, i + 1))}
                    disabled={i === sections.length - 1}
                    aria-label={`Turunkan etalase ${s.nama}`}
                    className="w-11 h-11 rounded-btn border border-border disabled:opacity-40 hover:bg-border/30 transition-colors shrink-0"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSection(s.id)}
                    aria-label={`Hapus etalase ${s.nama}`}
                    className="w-11 h-11 rounded-btn border border-warning/40 text-warning hover:bg-warning/10 transition-colors shrink-0"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="flex gap-2 items-start">
            <AuthField
              id="new-section"
              label="Tambah etalase"
              type="text"
              maxLength={30}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Baju"
            />
            <button
              type="button"
              onClick={addSection}
              className="mt-7 px-4 py-3 rounded-btn border border-border text-sm font-medium text-text-primary hover:bg-border/30 transition-colors min-h-[44px] shrink-0"
            >
              Tambah
            </button>
          </div>
          {error && <AuthAlert>{error}</AuthAlert>}
          <p className="text-xs text-text-secondary">
            Menghapus etalase tidak menghapus barangnya — barang itu cuma kembali tanpa etalase.
          </p>
        </fieldset>

        {feedback?.tone === "error" && <AuthAlert>{feedback.message}</AuthAlert>}
        {feedback?.tone === "ok" && (
          <p role="status" className="text-sm text-primary-dark font-medium">
            {feedback.message}
          </p>
        )}

        <button type="submit" disabled={busy} className={`${authButtonClass} self-start`}>
          {busy ? "Menyimpan..." : "Simpan Tata Letak"}
        </button>
      </form>
    </section>
  );
}
