"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Item, ItemStatus, Report, Profile } from "@/lib/types";
import { formatRupiah, formatTanggal } from "@/lib/format";
import VerifiedBadge from "@/components/verified-badge";

export type AdminUser = Pick<
  Profile,
  "id" | "nama" | "slug" | "email_verified_at" | "is_admin" | "is_suspended" | "created_at"
>;

type Tab = "listing" | "laporan" | "user";

const TABS: { id: Tab; label: string }[] = [
  { id: "listing", label: "Listing" },
  { id: "laporan", label: "Laporan" },
  { id: "user", label: "User" },
];

const NEXT_REPORT_STATUS: Record<Report["status"], Report["status"] | null> = {
  baru: "ditinjau",
  ditinjau: "selesai",
  selesai: null,
};

const actionButtonClass =
  "text-xs font-semibold px-3 py-2 rounded-btn min-h-[44px] border transition-colors disabled:opacity-60";

export default function AdminDashboard({
  currentUserId,
  stats,
  items: initialItems,
  reports: initialReports,
  users: initialUsers,
}: {
  currentUserId: string;
  stats: { active: number; sold: number; reports: number };
  items: Item[];
  reports: Report[];
  users: AdminUser[];
}) {
  const supabase = createClient();
  const [tab, setTab] = useState<Tab>("listing");
  const [items, setItems] = useState(initialItems);
  const [reports, setReports] = useState(initialReports);
  const [users, setUsers] = useState(initialUsers);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  async function setItemStatus(id: string, status: ItemStatus) {
    setBusyId(id);
    setError("");
    const { error: updateError } = await supabase.from("items").update({ status }).eq("id", id);
    setBusyId("");
    if (updateError) {
      setError(`Gagal mengubah status barang: ${updateError.message}`);
      return;
    }
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
  }

  async function deleteItem(id: string, nama: string) {
    if (!confirm(`Hapus "${nama}" permanen? Tindakan ini tidak bisa dibatalkan.`)) return;
    setBusyId(id);
    setError("");
    const { error: deleteError } = await supabase.from("items").delete().eq("id", id);
    setBusyId("");
    if (deleteError) {
      setError(`Gagal menghapus barang: ${deleteError.message}`);
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  async function advanceReport(report: Report) {
    const next = NEXT_REPORT_STATUS[report.status];
    if (!next) return;
    setBusyId(report.id);
    setError("");
    const { error: updateError } = await supabase
      .from("reports")
      .update({ status: next })
      .eq("id", report.id);
    setBusyId("");
    if (updateError) {
      setError(`Gagal memperbarui laporan: ${updateError.message}`);
      return;
    }
    setReports((prev) => prev.map((r) => (r.id === report.id ? { ...r, status: next } : r)));
  }

  async function setUserFlag(id: string, flag: "is_admin" | "is_suspended", value: boolean) {
    setBusyId(id);
    setError("");
    const { error: rpcError } = await supabase.rpc("admin_set_user_flag", {
      target_id: id,
      flag,
      value,
    });
    setBusyId("");
    if (rpcError) {
      setError(`Gagal memperbarui user: ${rpcError.message}`);
      return;
    }
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, [flag]: value } : u)));
  }

  return (
    <div className="max-w-5xl mx-auto w-full px-4 md:px-6 lg:px-10 py-8">
      <h1 className="font-heading text-2xl font-semibold mb-6">Panel Admin Moderasi</h1>

      <div className="grid grid-cols-3 gap-3 mb-8">
        <Stat label="Listing Aktif" value={stats.active} />
        <Stat label="Terjual" value={stats.sold} />
        <Stat label="Laporan Baru" value={stats.reports} />
      </div>

      <div role="tablist" aria-label="Bagian panel admin" className="flex gap-2 border-b border-border mb-5">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-3 text-sm font-medium min-h-[44px] border-b-2 -mb-px transition-colors ${
              tab === t.id
                ? "border-primary text-text-primary"
                : "border-transparent text-text-secondary hover:text-text-primary"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mb-4 text-warning text-sm bg-warning/10 border border-warning/40 rounded-card p-3">
          {error}
        </p>
      )}

      {tab === "listing" && (
        <Panel emptyLabel="Belum ada listing sama sekali." isEmpty={items.length === 0}>
          {items.map((item) => (
            <Row key={item.id}>
              <div className="min-w-0">
                {item.kind === "cari" ? (
                  // No standalone page exists for a want-to-buy post — it only
                  // ever renders inline on /dicari — so this stays plain text
                  // rather than linking somewhere that 404s.
                  <p className="font-medium truncate">{item.nama_barang}</p>
                ) : (
                  <Link href={`/u/${item.short_code}`} className="font-medium truncate block hover:underline">
                    {item.nama_barang}
                  </Link>
                )}
                <p className="text-sm text-primary-dark font-semibold">{formatRupiah(item.harga)}</p>
                <div className="flex items-center gap-1.5">
                  <StatusPill status={item.status} />
                  {item.kind === "cari" && (
                    <span className="inline-block text-xs px-2 py-0.5 rounded-full bg-accent/40 text-text-primary font-medium">
                      Dicari
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                {item.status === "disembunyikan" ? (
                  <button
                    onClick={() => setItemStatus(item.id, "tersedia")}
                    disabled={busyId === item.id}
                    className={`${actionButtonClass} border-border text-text-primary hover:bg-border/30`}
                  >
                    Tampilkan
                  </button>
                ) : (
                  <button
                    onClick={() => setItemStatus(item.id, "disembunyikan")}
                    disabled={busyId === item.id}
                    className={`${actionButtonClass} border-border text-text-primary hover:bg-border/30`}
                  >
                    Sembunyikan
                  </button>
                )}
                <button
                  onClick={() => deleteItem(item.id, item.nama_barang)}
                  disabled={busyId === item.id}
                  className={`${actionButtonClass} border-warning/40 text-warning hover:bg-warning/10`}
                >
                  Hapus
                </button>
              </div>
            </Row>
          ))}
        </Panel>
      )}

      {tab === "laporan" && (
        <Panel emptyLabel="Tidak ada laporan masuk." isEmpty={reports.length === 0}>
          {reports.map((r) => (
            <Row key={r.id}>
              <div className="min-w-0">
                <p className="font-medium truncate">
                  {r.review_id
                    ? "Ulasan dilaporkan"
                    : (r.items?.nama_barang ?? "Barang sudah dihapus")}
                </p>
                <p className="text-sm text-text-secondary">{r.alasan}</p>
                <p className="text-xs text-text-secondary mt-0.5">{formatTanggal(r.created_at)}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    r.status === "selesai" ? "bg-success/20 text-success" : "bg-warning/20 text-warning"
                  }`}
                >
                  {r.status}
                </span>
                {r.items && r.item_id && (
                  <button
                    onClick={() => setItemStatus(r.item_id!, "disembunyikan")}
                    disabled={busyId === r.item_id}
                    className={`${actionButtonClass} border-border text-text-primary hover:bg-border/30`}
                  >
                    Sembunyikan barang
                  </button>
                )}
                {NEXT_REPORT_STATUS[r.status] && (
                  <button
                    onClick={() => advanceReport(r)}
                    disabled={busyId === r.id}
                    className={`${actionButtonClass} border-transparent bg-secondary/60 text-text-primary`}
                  >
                    Tandai {NEXT_REPORT_STATUS[r.status]}
                  </button>
                )}
              </div>
            </Row>
          ))}
        </Panel>
      )}

      {tab === "user" && (
        <Panel emptyLabel="Belum ada user terdaftar." isEmpty={users.length === 0}>
          {users.map((u) => {
            const isSelf = u.id === currentUserId;
            return (
              <Row key={u.id}>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link href={`/toko/${u.slug}`} className="font-medium truncate hover:underline">
                      {u.nama}
                    </Link>
                    {u.email_verified_at && <VerifiedBadge />}
                    {u.is_admin && (
                      <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-accent text-primary-dark font-semibold">
                        admin
                      </span>
                    )}
                    {u.is_suspended && (
                      <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-warning/20 text-warning font-semibold">
                        dibekukan
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-text-secondary mt-0.5">
                    Bergabung {formatTanggal(u.created_at)}
                    {isSelf && " · akun kamu"}
                  </p>
                </div>
                {!isSelf && (
                  <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                    <button
                      onClick={() => setUserFlag(u.id, "is_admin", !u.is_admin)}
                      disabled={busyId === u.id}
                      className={`${actionButtonClass} border-border text-text-primary hover:bg-border/30`}
                    >
                      {u.is_admin ? "Cabut admin" : "Jadikan admin"}
                    </button>
                    <button
                      onClick={() => setUserFlag(u.id, "is_suspended", !u.is_suspended)}
                      disabled={busyId === u.id}
                      className={`${actionButtonClass} border-warning/40 text-warning hover:bg-warning/10`}
                    >
                      {u.is_suspended ? "Lepas bekuan" : "Bekukan"}
                    </button>
                  </div>
                )}
              </Row>
            );
          })}
        </Panel>
      )}
    </div>
  );
}

function Panel({
  isEmpty,
  emptyLabel,
  children,
}: {
  isEmpty: boolean;
  emptyLabel: string;
  children: React.ReactNode;
}) {
  if (isEmpty) {
    return (
      <div className="text-center py-16 text-text-secondary text-sm border border-dashed border-border rounded-card">
        {emptyLabel}
      </div>
    );
  }
  return <div className="flex flex-col gap-2">{children}</div>;
}

function Row({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 bg-surface border border-border rounded-card p-3 flex-wrap sm:flex-nowrap">
      {children}
    </div>
  );
}

function StatusPill({ status }: { status: ItemStatus }) {
  const tone =
    status === "tersedia"
      ? "bg-success/20 text-success"
      : status === "terjual"
        ? "bg-border/50 text-text-secondary"
        : "bg-warning/20 text-warning";
  return <span className={`inline-block mt-1 text-[11px] px-2 py-0.5 rounded-full ${tone}`}>{status}</span>;
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-surface border border-border rounded-card p-4 text-center">
      <p className="text-2xl font-heading font-semibold">{value}</p>
      <p className="text-xs text-text-secondary">{label}</p>
    </div>
  );
}
