"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AuthField, AuthAlert, authButtonClass } from "@/components/auth-ui";
import ImageField from "@/components/image-field";
import { contrastRatio, readableInk } from "@/lib/contrast";
import {
  ACCENT_BG,
  ACCENT_LIST,
  PAYMENT_METHODS,
  type Accent,
  type PaymentMethod,
  type Profile,
} from "@/lib/types";

const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/;
const IG_REGEX = /^[A-Za-z0-9._]{1,30}$/;
const BUCKET = "item-photos";

function storagePath(publicUrl: string | null) {
  if (!publicUrl) return null;
  const [, path] = publicUrl.split(`/${BUCKET}/`);
  return path || null;
}

export type ShopSettings = Pick<
  Profile,
  | "slug"
  | "shop_name"
  | "bio"
  | "avatar_url"
  | "banner_url"
  | "accent"
  | "accent_hex"
  | "about"
  | "wa_template"
  | "payment_methods"
  | "shopee_url"
  | "tokopedia_url"
  | "tiktok_username"
  | "linktree_url"
  | "instagram"
  | "cod_area"
>;

const URL_RULES: { key: string; label: string; pattern: RegExp }[] = [
  { key: "shopee", label: "Shopee", pattern: /^https:\/\/(www\.)?(shopee\.co\.id|s\.shopee\.co\.id)\// },
  { key: "tokopedia", label: "Tokopedia", pattern: /^https:\/\/(www\.)?tokopedia\.com\// },
  { key: "linktree", label: "Linktree", pattern: /^https:\/\/linktr\.ee\// },
];

export default function ShopSettingsForm({
  userId,
  initial,
}: {
  userId: string;
  initial: ShopSettings;
}) {
  const router = useRouter();
  const supabase = createClient();

  const [slug, setSlug] = useState(initial.slug);
  const [shopName, setShopName] = useState(initial.shop_name ?? "");
  const [bio, setBio] = useState(initial.bio ?? "");
  const [accent, setAccent] = useState<Accent>(initial.accent);
  const [accentHex, setAccentHex] = useState<string | null>(initial.accent_hex);
  const [about, setAbout] = useState(initial.about ?? "");
  const [waTemplate, setWaTemplate] = useState(initial.wa_template ?? "");
  const [payments, setPayments] = useState<PaymentMethod[]>(initial.payment_methods ?? []);
  const [shopee, setShopee] = useState(initial.shopee_url ?? "");
  const [tokopedia, setTokopedia] = useState(initial.tokopedia_url ?? "");
  const [tiktok, setTiktok] = useState(initial.tiktok_username ?? "");
  const [linktree, setLinktree] = useState(initial.linktree_url ?? "");
  const [instagram, setInstagram] = useState(initial.instagram ?? "");
  const [codArea, setCodArea] = useState(initial.cod_area ?? "");
  const [avatarUrl, setAvatarUrl] = useState(initial.avatar_url);
  const [bannerUrl, setBannerUrl] = useState(initial.banner_url);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "ok" | "error"; message: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const next: Record<string, string> = {};
    const slugClean = slug.trim().toLowerCase();
    const igClean = instagram.trim().replace(/^@/, "");

    if (!SLUG_REGEX.test(slugClean)) {
      next.slug = "3-30 karakter, huruf kecil, angka, dan tanda hubung saja";
    }
    if (shopName.length > 40) next.shopName = "Maksimal 40 karakter";
    if (bio.length > 160) next.bio = "Maksimal 160 karakter";
    if (igClean && !IG_REGEX.test(igClean)) next.instagram = "Username Instagram tidak valid";
    if (codArea.length > 60) next.codArea = "Maksimal 60 karakter";

    const tiktokClean = tiktok.trim().replace(/^@/, "");
    if (tiktokClean && !/^[A-Za-z0-9._]{1,24}$/.test(tiktokClean)) {
      next.tiktok = "Username TikTok tidak valid";
    }

    const urlValues: Record<string, string> = {
      shopee: shopee.trim(),
      tokopedia: tokopedia.trim(),
      linktree: linktree.trim(),
    };
    for (const rule of URL_RULES) {
      const value = urlValues[rule.key];
      if (value && !rule.pattern.test(value)) {
        next[rule.key] = `Harus tautan ${rule.label} resmi`;
      }
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);

    if (slugClean !== initial.slug) {
      const { data: taken } = await supabase
        .from("profiles")
        .select("id")
        .eq("slug", slugClean)
        .maybeSingle();
      if (taken) {
        setBusy(false);
        setErrors({ slug: "Alamat toko ini sudah dipakai orang lain" });
        return;
      }
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        slug: slugClean,
        shop_name: shopName.trim() || null,
        bio: bio.trim() || null,
        accent,
        accent_hex: accentHex,
        about: about.trim() || null,
        wa_template: waTemplate.trim() || null,
        payment_methods: payments.length > 0 ? payments : null,
        shopee_url: urlValues.shopee || null,
        tokopedia_url: urlValues.tokopedia || null,
        tiktok_username: tiktokClean || null,
        linktree_url: urlValues.linktree || null,
        instagram: igClean || null,
        cod_area: codArea.trim() || null,
        avatar_url: avatarUrl,
        banner_url: bannerUrl,
      })
      .eq("id", userId);

    setBusy(false);

    if (error) {
      setFeedback({ tone: "error", message: `Gagal menyimpan: ${error.message}` });
      return;
    }

    // Only once the row is saved, so abandoning the form never deletes an image
    // the profile still points at. A failed cleanup leaves an orphan file, which
    // is not worth interrupting the user over.
    const stale = [
      avatarUrl !== initial.avatar_url ? storagePath(initial.avatar_url) : null,
      bannerUrl !== initial.banner_url ? storagePath(initial.banner_url) : null,
    ].filter((p): p is string => p !== null);

    if (stale.length > 0) {
      await supabase.storage.from(BUCKET).remove(stale);
    }

    setFeedback({ tone: "ok", message: "Tampilan toko tersimpan." });
    router.refresh();
  }

  return (
    <section className="bg-surface border border-border rounded-card p-5 shadow-soft">
      <h2 className="font-heading text-lg font-semibold text-text-primary">Tampilan Toko</h2>
      <p className="text-text-secondary text-sm mt-0.5 mb-4">
        Ini yang dilihat pembeli waktu kamu bagikan tautan toko.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <AuthField
          id="slug"
          label="Alamat toko"
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          hint={`/toko/${slug.trim().toLowerCase() || "..."}`}
          error={errors.slug}
        />

        <AuthField
          id="shop-name"
          label="Nama toko"
          type="text"
          maxLength={40}
          value={shopName}
          onChange={(e) => setShopName(e.target.value)}
          placeholder="Lemari Yandura"
          hint="Kosongkan kalau mau pakai nama aslimu."
          error={errors.shopName}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="bio" className="text-sm text-text-secondary">
            Bio
          </label>
          <textarea
            id="bio"
            rows={3}
            maxLength={160}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Jual baju & buku kuliah yang masih layak pakai."
            className="w-full border border-border rounded-btn px-3.5 py-3 text-sm bg-surface text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
          <p className="text-xs text-text-secondary">{bio.length}/160 karakter</p>
          {errors.bio && <p className="text-warning text-xs">{errors.bio}</p>}
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm text-text-secondary mb-1">Warna toko</legend>
          <div className="flex flex-wrap gap-2">
            {ACCENT_LIST.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => {
                  setAccent(a.id);
                  setAccentHex(null);
                }}
                aria-pressed={!accentHex && accent === a.id}
                aria-label={a.label}
                title={a.label}
                className={`w-11 h-11 rounded-full ${ACCENT_BG[a.id]} border-2 transition-transform ${
                  !accentHex && accent === a.id
                    ? "border-text-primary scale-110"
                    : "border-transparent hover:scale-105"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-3 flex-wrap mt-2">
            <label
              htmlFor="accent-hex"
              className="text-sm text-text-secondary flex items-center gap-2 cursor-pointer"
            >
              <input
                id="accent-hex"
                type="color"
                value={accentHex ?? "#e8b4b8"}
                onChange={(e) => setAccentHex(e.target.value)}
                className="w-11 h-11 rounded-btn border border-border bg-surface cursor-pointer"
              />
              Atau pilih warna sendiri
            </label>

            {accentHex && (
              <>
                <span
                  className="inline-flex items-center px-3 py-2 rounded-btn text-sm font-semibold"
                  style={{ backgroundColor: accentHex, color: readableInk(accentHex) }}
                >
                  Contoh teks
                </span>
                <span className="text-xs text-text-secondary">
                  kontras {contrastRatio(readableInk(accentHex), accentHex).toFixed(1)}:1
                </span>
                <button
                  type="button"
                  onClick={() => setAccentHex(null)}
                  className="text-sm text-warning underline underline-offset-4 min-h-[44px] px-2"
                >
                  Kembali ke warna bawaan
                </button>
              </>
            )}
          </div>
          <p className="text-xs text-text-secondary">
            Warna apa pun boleh — tinta di atasnya dipilih otomatis supaya tetap terbaca.
          </p>
        </fieldset>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="about" className="text-sm text-text-secondary">
            Tentang toko
          </label>
          <textarea
            id="about"
            rows={5}
            maxLength={1000}
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            placeholder="Cerita singkat soal tokomu: barangnya dari mana, kenapa jualan, aturan main."
            className="w-full border border-border rounded-btn px-3.5 py-3 text-sm bg-surface text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
          <p className="text-xs text-text-secondary">{about.length}/1000 karakter</p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="wa-template" className="text-sm text-text-secondary">
            Pesan WhatsApp otomatis
          </label>
          <textarea
            id="wa-template"
            rows={3}
            maxLength={300}
            value={waTemplate}
            onChange={(e) => setWaTemplate(e.target.value)}
            placeholder="Halo kak, saya mau tanya soal {barang} ({harga}). Masih ada?"
            className="w-full border border-border rounded-btn px-3.5 py-3 text-sm bg-surface text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
          <p className="text-xs text-text-secondary">
            Pakai {"{barang}"}, {"{harga}"}, dan {"{penjual}"} untuk diisi otomatis. Kosongkan untuk
            memakai pesan bawaan.
          </p>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm text-text-secondary mb-1">Pembayaran diterima</legend>
          <div className="flex flex-wrap gap-2">
            {PAYMENT_METHODS.map((m) => {
              const on = payments.includes(m.id);
              return (
                <label
                  key={m.id}
                  className={`inline-flex items-center gap-2 px-3 py-2 rounded-btn border text-sm min-h-[44px] cursor-pointer transition-colors ${
                    on ? "border-primary-dark bg-secondary/30" : "border-border hover:bg-border/20"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={(e) =>
                      setPayments((prev) =>
                        e.target.checked ? [...prev, m.id] : prev.filter((p) => p !== m.id)
                      )
                    }
                    className="w-4 h-4"
                  />
                  {m.label}
                </label>
              );
            })}
          </div>
        </fieldset>

        <AuthField
          id="tiktok"
          label="TikTok"
          type="text"
          value={tiktok}
          onChange={(e) => setTiktok(e.target.value)}
          placeholder="namakamu"
          hint="Tanpa tanda @."
          error={errors.tiktok}
        />
        <AuthField
          id="shopee"
          label="Tautan Shopee"
          type="url"
          value={shopee}
          onChange={(e) => setShopee(e.target.value)}
          placeholder="https://shopee.co.id/namatoko"
          error={errors.shopee}
        />
        <AuthField
          id="tokopedia"
          label="Tautan Tokopedia"
          type="url"
          value={tokopedia}
          onChange={(e) => setTokopedia(e.target.value)}
          placeholder="https://tokopedia.com/namatoko"
          error={errors.tokopedia}
        />
        <AuthField
          id="linktree"
          label="Tautan Linktree"
          type="url"
          value={linktree}
          onChange={(e) => setLinktree(e.target.value)}
          placeholder="https://linktr.ee/namakamu"
          error={errors.linktree}
        />

        <ImageField
          id="avatar"
          label="Foto profil"
          value={avatarUrl}
          onChange={setAvatarUrl}
          userId={userId}
          shape="square"
        />

        <ImageField
          id="banner"
          label="Banner toko"
          value={bannerUrl}
          onChange={setBannerUrl}
          userId={userId}
          shape="banner"
          hint="Paling bagus rasio 3:1. Kalau kosong, dipakai warna toko pilihanmu."
        />

        <AuthField
          id="instagram"
          label="Instagram"
          type="text"
          value={instagram}
          onChange={(e) => setInstagram(e.target.value)}
          placeholder="namakamu"
          hint="Tanpa tanda @."
          error={errors.instagram}
        />

        <AuthField
          id="cod-area"
          label="Area COD favorit"
          type="text"
          maxLength={60}
          value={codArea}
          onChange={(e) => setCodArea(e.target.value)}
          placeholder="Sekitar FISIP / Grendeng"
          error={errors.codArea}
        />

        {feedback?.tone === "error" && <AuthAlert>{feedback.message}</AuthAlert>}
        {feedback?.tone === "ok" && (
          <p role="status" className="text-sm text-primary-dark font-medium">
            {feedback.message}
          </p>
        )}

        <button type="submit" disabled={busy} className={`${authButtonClass} self-start`}>
          {busy ? "Menyimpan..." : "Simpan Tampilan Toko"}
        </button>
      </form>
    </section>
  );
}
