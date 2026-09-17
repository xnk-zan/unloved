import { ImageResponse } from "next/og";
import { createClient } from "@/lib/supabase/server";
import { readableInk, isValidHex } from "@/lib/contrast";
import { sellerLabel } from "@/lib/format";

export const alt = "Toko di UnLoved";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PRESET: Record<string, string> = {
  rose: "#E8B4B8",
  sage: "#B8D8C8",
  lavender: "#C9C4E8",
  amber: "#EFD3A3",
  sky: "#AFD0E8",
  clay: "#E2BFA8",
};

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: shop } = await supabase
    .from("profiles")
    .select("id, nama, shop_name, bio, accent, accent_hex")
    .eq("slug", slug)
    .maybeSingle();

  const title = shop ? sellerLabel(shop) : "UnLoved";
  const tint =
    shop?.accent_hex && isValidHex(shop.accent_hex)
      ? shop.accent_hex
      : (PRESET[shop?.accent ?? "rose"] ?? PRESET.rose);
  const ink = readableInk(tint);

  const { count } = shop
    ? await supabase
        .from("items")
        .select("id", { count: "exact", head: true })
        .eq("user_id", shop.id)
        .eq("status", "tersedia")
        .eq("kind", "jual")
    : { count: 0 };

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: tint,
          color: ink,
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, letterSpacing: 4, opacity: 0.75 }}>
          UNLOVED · MARKETPLACE MAHASISWA UNSOED
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 82, fontWeight: 700, lineHeight: 1.1 }}>
            {title.slice(0, 48)}
          </div>
          {shop?.bio && (
            <div style={{ display: "flex", fontSize: 34, opacity: 0.85 }}>
              {shop.bio.slice(0, 90)}
            </div>
          )}
        </div>

        <div style={{ display: "flex", fontSize: 32, opacity: 0.8 }}>
          {count ?? 0} barang siap dibeli · unloved.cloud/toko/{slug}
        </div>
      </div>
    ),
    size
  );
}
