import { ImageResponse } from "next/og";
import { OtterOgSvg } from "@/lib/otter-og";

export const alt = "UnLoved — Marketplace Preloved & Karya Mahasiswa Unsoed";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#E8B4B8",
          color: "#2D2A26",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", fontSize: 30, letterSpacing: 4, opacity: 0.75 }}>
            UNLOVED · MARKETPLACE MAHASISWA UNSOED
          </div>
          <OtterOgSvg size={110} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 82, fontWeight: 700, lineHeight: 1.1 }}>
            Preloved & karya mahasiswa
          </div>
          <div style={{ display: "flex", fontSize: 34, opacity: 0.85 }}>
            Deal langsung via WhatsApp, tanpa biaya admin.
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 32, opacity: 0.8 }}>unloved.cloud</div>
      </div>
    ),
    size
  );
}
