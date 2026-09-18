import { ImageResponse } from "next/og";
import { OtterOgSvg } from "@/lib/otter-og";

// Android may crop a maskable icon to a circle, so the otter sits inside the
// safe zone (80% of the canvas) and the tint runs edge to edge behind it.
export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#E8B4B8",
        }}
      >
        <OtterOgSvg size={340} />
      </div>
    ),
    { width: 512, height: 512 }
  );
}
