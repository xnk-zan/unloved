import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import SettingsForm from "@/components/settings-form";
import ShopSettingsForm from "@/components/shop-settings-form";
import ShopPresenceForm from "@/components/shop-presence-form";
import ShopLayoutForm from "@/components/shop-layout-form";

export const metadata: Metadata = {
  title: "Pengaturan",
  robots: { index: false },
};

export default async function PengaturanPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/pengaturan");

  const [{ data: profile, error }, { data: sections }] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "nama, email_verified_at, slug, shop_name, bio, avatar_url, banner_url, accent, accent_hex, about, wa_template, payment_methods, shopee_url, tokopedia_url, tiktok_username, linktree_url, instagram, cod_area, has_physical_shop, maps_url, shop_address, opening_hours, vacation_until, kabupaten, kecamatan, fakultas, jurusan, announcement, section_order"
      )
      .eq("id", user.id)
      .single(),
    supabase
      .from("shop_sections")
      .select("id, nama, position")
      .eq("user_id", user.id)
      .order("position"),
  ]);

  return (
    <div className="max-w-[820px] mx-auto w-full px-4 md:px-6 lg:px-10 py-8 flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-semibold text-text-primary">
          Pengaturan
        </h1>
        <p className="text-text-secondary mt-1">
          Atur tampilan toko dan data akun kamu.{" "}
          <Link href="/profil" className="underline underline-offset-4">
            Kembali ke Toko Saya
          </Link>
        </p>
      </div>

      {error || !profile ? (
        <p role="alert" className="text-warning font-medium">
          Gagal memuat data akun. Coba muat ulang halaman.
        </p>
      ) : (
        <>
          <ShopSettingsForm
            userId={user.id}
            initial={{
              slug: profile.slug,
              shop_name: profile.shop_name,
              bio: profile.bio,
              avatar_url: profile.avatar_url,
              banner_url: profile.banner_url,
              accent: profile.accent,
              accent_hex: profile.accent_hex,
              about: profile.about,
              wa_template: profile.wa_template,
              payment_methods: profile.payment_methods,
              shopee_url: profile.shopee_url,
              tokopedia_url: profile.tokopedia_url,
              tiktok_username: profile.tiktok_username,
              linktree_url: profile.linktree_url,
              instagram: profile.instagram,
              cod_area: profile.cod_area,
            }}
          />
          <ShopLayoutForm
            userId={user.id}
            initialAnnouncement={profile.announcement}
            initialOrder={profile.section_order}
            initialSections={sections ?? []}
          />
          <ShopPresenceForm
            userId={user.id}
            initial={{
              has_physical_shop: profile.has_physical_shop,
              maps_url: profile.maps_url,
              shop_address: profile.shop_address,
              opening_hours: profile.opening_hours,
              vacation_until: profile.vacation_until,
              kabupaten: profile.kabupaten,
              kecamatan: profile.kecamatan,
              fakultas: profile.fakultas,
              jurusan: profile.jurusan,
            }}
          />
          <SettingsForm
            userId={user.id}
            email={user.email ?? ""}
            initialNama={profile.nama}
            initialWa={(user.user_metadata?.wa as string | undefined) ?? null}
            emailVerifiedAt={profile.email_verified_at}
          />
        </>
      )}
    </div>
  );
}
