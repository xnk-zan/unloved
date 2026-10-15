import { ImageResponse } from "next/og";
import { readFileSync } from "fs";
import { join } from "path";

export const alt = "UnLoved — Marketplace Preloved & Karya Mahasiswa Unsoed";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logoDataUrl = `data:image/png;base64,${readFileSync(
    join(process.cwd(), "public/icon-512.png")
  ).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#B5485A",
          color: "#FFFFFF",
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
          {/* next/og's ImageResponse renders via Satori, not the DOM — next/image doesn't apply here. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoDataUrl} width={110} height={110} alt="" />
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
